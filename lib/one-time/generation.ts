import { withSpeedTransport, type SpeedTransport } from "../generation/speedTransport";
import { providerAspectRatio } from "../config/aspectRatios.ts";
import type { AspectRatio } from "../config/aspectRatios.ts";
import { reportGeneration } from "../analytics/pvuv";
import { isUnassignedOneTime } from "./universal";
import { withFishCaption } from "../generation/fishCaption";
import "server-only";
import { getTemplate } from "../config/templates";
import { getProvider, VideoProviderConfigurationError } from "../providers";
import type { VideoProvider } from "../providers";
import { deleteObject, getObject } from "../storage";
import { getJobStore } from "../jobs/store";
import { claimBrowserOneTimeGeneration, claimOneTimeGeneration, claimUploadedOneTimeGeneration, getOneTimeOrder, getOwnedOneTimeOrder, markOneTimeWorkflow, releaseOneTimeGeneration, requireOneTimeAction, type OneTimeOrder } from "./store";
import { decodePhotoStorageBundle, decodePhotoStorageRefs } from "../generation/inputPhotos";
import { PROVIDER_CREATE_OUTCOME_UNKNOWN } from "../providers/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function submitClaimedGeneration(
  orderId: string,
  jobId: string,
  created: boolean,
  provider?: VideoProvider,
  caption: string | null = null,
  transport: SpeedTransport | null = null,
) {
  const order = await getOneTimeOrder(orderId);
  if (!order) throw new Error("ORDER_NOT_FOUND");
  const store = getJobStore();
  const job = await store.get(jobId);
  if (!job) throw new Error("JOB_NOT_FOUND");
  if (!created) return job;
  if (!provider || provider.mock) throw new Error("VIDEO_PROVIDER_NOT_CONFIGURED");
  // Persist the provider before any external request. Later admin changes cannot
  // redirect this task's polling or recovery to a different platform.
  await store.update(job.id, { provider: provider.name });

  const configured = getTemplate(order.templateId);
  const template = configured ? withSpeedTransport(withFishCaption(configured, caption), transport) : undefined;
  const { refs: photoRefs, slots: photoSlots } = decodePhotoStorageBundle(order.photoStorageRef);
  const photos = await Promise.all(photoRefs.map((ref) => getObject(ref)));
  const photo = photos[0];
  if (!template || !photo || photos.some((item) => !item)) {
    await store.update(job.id, { status: "failed", errorCode: "ONE_TIME_INPUT_UNAVAILABLE" });
    await releaseOneTimeGeneration(job.id);
    await reportGeneration(job, "generation_failed", "ONE_TIME_INPUT_UNAVAILABLE");
    throw new Error("ONE_TIME_INPUT_UNAVAILABLE");
  }
  let providerTaskId: string;
  try {
    ({ providerTaskId } = await provider.createJob({
      photo, photoStorageRef: photoRefs[0], additionalPhotoStorageRefs: photoRefs.slice(1), photoSlots, template, quality: order.resolution,
      durationSeconds: order.durationSeconds, resolution: order.resolution,
      aspectRatio: providerAspectRatio(template, order.aspectRatio as AspectRatio), simulateFail: false,
      providerIdempotencyKey: job.id,
    }));
  } catch (error) {
    const uncertain = error instanceof Error && (
      error.message === PROVIDER_CREATE_OUTCOME_UNKNOWN ||
      error.message === "SEEAPI_CREATE_OUTCOME_UNKNOWN"
    );
    if (uncertain) {
      await store.update(job.id, { errorCode: "PROVIDER_CREATE_OUTCOME_UNKNOWN" });
      // A provider request can time out after the remote task was accepted. Do
      // not make the entitlement reusable and risk a second paid run.
      await requireOneTimeAction(job.id);
    } else {
      // A definitive create rejection means no upstream task exists. Restore
      // the pass so the buyer can correct the input and retry.
      await store.update(job.id, { status: "failed", errorCode: "PROVIDER_CREATE_FAILED" });
      await reportGeneration(job, "generation_failed", "PROVIDER_CREATE_FAILED");
      await releaseOneTimeGeneration(job.id);
    }
    throw error;
  }
  try {
    await store.update(job.id, { providerTaskId });
    await reportGeneration(job, "generation_started");
    await markOneTimeWorkflow(orderId, "processing");
  } catch (error) {
    console.error(JSON.stringify({
      event: "provider_task_persist_failed",
      jobId: job.id,
      provider: provider.name,
      templateId: template.id,
      stage: "persist_provider_task_id",
      purchaseMode: "one_time",
      message: error instanceof Error ? error.message.slice(0, 200) : String(error),
    }));
    await requireOneTimeAction(job.id).catch(() => {});
    throw new Error("GENERATION_STATE_UNCERTAIN");
  }
  return (await store.get(job.id)) ?? job;
}

async function getOneTimeProvider(templateId: string) {
  const template = getTemplate(templateId);
  if (template?.generationPaused) throw new Error("GENERATION_TEMPORARILY_UNAVAILABLE");
  try {
    const provider = await getProvider(template?.providerOverride);
    if (provider.mock) throw new Error("VIDEO_PROVIDER_NOT_CONFIGURED");
    return provider;
  } catch (error) {
    if (error instanceof VideoProviderConfigurationError) throw new Error("VIDEO_PROVIDER_NOT_CONFIGURED");
    throw error;
  }
}

export async function startUploadedOneTimeGeneration(
  order: OneTimeOrder,
  spec: Pick<OneTimeOrder, "templateId" | "durationSeconds" | "aspectRatio">,
  validatedPhotoRef: string,
  caption: string | null,
  transport: SpeedTransport | null,
) {
  let provider: VideoProvider;
  let jobId: string;
  try {
    provider = await getOneTimeProvider(spec.templateId);
    jobId = await claimUploadedOneTimeGeneration(order, spec, validatedPhotoRef);
  } catch (error) {
    // A lost transaction response can follow a committed claim. Keep its inputs
    // if the order references them or if the database is temporarily unreadable.
    const current = await getOwnedOneTimeOrder(order.id, order.sessionHash).catch(() => null);
    if (current && current.photoStorageRef !== validatedPhotoRef) {
      await Promise.all(decodePhotoStorageRefs(validatedPhotoRef).map((ref) => deleteObject(ref).catch(() => {})));
    }
    throw error;
  }
  return submitClaimedGeneration(order.id, jobId, true, provider, caption, transport);
}

export async function startOneTimeGeneration(orderId: string, sessionHash: string) {
  const order = await getOwnedOneTimeOrder(orderId, sessionHash);
  if (!order || order.deliveryMode !== "browser") throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("PAYMENT_NOT_CONFIRMED");
  if (isUnassignedOneTime(order.templateId)) throw new Error("TEMPLATE_SELECTION_REQUIRED");
  if (order.uploadAfterPayment) throw new Error("UPLOAD_REQUIRED");
  const store = getJobStore();
  if (order.currentGenerationJobId) {
    const existing = await store.get(order.currentGenerationJobId);
    if (existing && ["queued", "processing", "succeeded"].includes(existing.status)) return existing;
  }
  const provider = await getOneTimeProvider(order.templateId);
  const claimed = await claimBrowserOneTimeGeneration(orderId, sessionHash);
  return submitClaimedGeneration(orderId, claimed.jobId, claimed.created, provider);
}

export async function startLegacyEmailOneTimeGeneration(orderId: string, sessionHash: string, rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) throw new Error("INVALID_EMAIL");
  const order = await getOwnedOneTimeOrder(orderId, sessionHash);
  if (!order || order.deliveryMode !== "email") throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("PAYMENT_NOT_CONFIRMED");
  const store = getJobStore();
  if (order.currentGenerationJobId) {
    const existing = await store.get(order.currentGenerationJobId);
    if (existing && ["queued", "processing", "succeeded"].includes(existing.status)) return existing;
  }
  const provider = await getOneTimeProvider(order.templateId);
  const claimed = await claimOneTimeGeneration(orderId, sessionHash, email);
  return submitClaimedGeneration(orderId, claimed.jobId, claimed.created, provider);
}
