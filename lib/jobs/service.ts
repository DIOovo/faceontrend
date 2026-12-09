import { SHAKE_IT_OFF_TEMPLATE_ID } from "../config/shakeItOffPhotoRoles";
import { withSpeedTransport } from "../generation/speedTransport";
import { needsOutputPadding, providerAspectRatio, isAspectRatio } from "../config/aspectRatios.ts";
import { assertVideoEncoderAvailable, padOutputVideo } from "../video/reframe";
import { reportGeneration } from "../analytics/pvuv";
import { parseFishCaption, withFishCaption } from "../generation/fishCaption";
import crypto from "crypto";
import { getActiveTemplate, getTemplate, type VideoTemplate } from "../config/templates";
import {
  getTemplateGenerationCredits,
  isRealSpecSupported,
  normalizeAspectRatio,
  normalizeDuration,
  normalizeResolution,
  PROVIDER_CNY_PER_SECOND,
} from "../config/credits";
import { isDevTestUser } from "../config/dev";
import { gtaLoadingScreen, GTA_LOADING_SCREEN_MAX_PHOTO_BYTES } from "../config/gtaLoadingScreen";
import { GTA_LOADING_SCREEN_CREDITS, NANO_BANANA_IMAGE_CREDITS } from "../config/pricing";
import { getImageTemplate, isNanoBananaAspectRatio, isNanoBananaResolution, nanoBanana, parseNanoBananaPrompt } from "../config/nanoBanana";
import { createNanoBananaJob, pollNanoBananaJob, isReplicateImageResultUrl, replicateImageConfigured, replicateImageToPng } from "../providers/replicateImage.provider";
import { getProvider, getProviderForJob, VideoProviderConfigurationError } from "../providers";
import { createLoadingScreenJob, pollLoadingScreenJob } from "../providers/nanoapiImage.provider";
import { PROVIDER_CREATE_OUTCOME_UNKNOWN, type ProviderPollResult, type VideoProvider } from "../providers/types";
import { moderationConfigured, runNsfwDetection } from "../moderation/falNsfw";
import { sniffImageContentType } from "../moderation/adminTest";
import { getJobStore, type JobRecord, type ProviderUsage } from "./store";
import { commitCredits, holdCredits, refundCredits } from "./credits";
import { databaseConfigured } from "../database";
import { r2Configured } from "../r2";
import { BUCKETS, contentTypeToExt, createDownloadRedirect, deleteObject, objectExists, privateObjectRef, putObject, putResponseObject, requireTemplateReferenceImages } from "../storage";
import {
  runRecoveryBatch,
  type RecoveryBatchSummary,
} from "./recoveryBatch";
import { completeOneTimeGeneration, markOneTimeWorkflow, releaseOneTimeGeneration } from "../one-time/store";
import { decodePhotoStorageRefs, encodePhotoStorageRefs } from "../generation/inputPhotos";
import { generationPublicEnabled, nanoBananaImageGenerationEnabled } from "../config/features";
import { nanoApiConfigured } from "../providers/providerSelection";

export class AppError extends Error {
  constructor(public code: string, public status = 400) {
    super(code);
  }
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // wan3.0 参考图限制:≤20MB,站内更严取 5MB
// Reaching this age does not prove an upstream failure. Keep polling the same
// provider task and surface a confirmation-pending state without refunding.
const PROVIDER_CONFIRMATION_THRESHOLD_MS = 6 * 60 * 60 * 1000;
const RECOVERY_LEASE_SECONDS = 4 * 60;
const RECOVERY_BATCH_LIMIT = 1;

function safeLogMessage(error: unknown, maxLength = 200): string {
  const message = error instanceof Error
    ? `${error.message}${error.cause ? ` | cause: ${String((error.cause as { code?: string }).code ?? error.cause)}` : ""}`
    : String(error);
  return message
    .replace(/https?:\/\/\S+/gi, "<url>")
    .replace(/(?:Bearer\s+)?eyJ[\w.-]+/gi, "<token>")
    .slice(0, maxLength);
}

const store = getJobStore();

export function loadingScreenGenerationReady(): boolean {
  return generationPublicEnabled && nanoApiConfigured() && Boolean(databaseConfigured) && r2Configured &&
    moderationConfigured() && !["0", "false"].includes(process.env.REAL_GENERATION_ENABLED ?? "");
}

export function nanoBananaGenerationReady(): boolean {
  return nanoBananaImageGenerationEnabled && replicateImageConfigured() && Boolean(databaseConfigured) && r2Configured &&
    (process.env.CRON_SECRET?.length ?? 0) >= 16 && moderationConfigured() && !["0", "false"].includes(process.env.REAL_GENERATION_ENABLED ?? "");
}

export interface CreateGenerationInput {
  userId: string;
  templateId: string | null;
  imagePrompt?: unknown;
  speedTransport?: unknown;
  fishCaptionEnabled?: unknown;
  fishCaptionSubject?: unknown;
  fishCaptionPronoun?: unknown;
  duration: number | string | null;
  resolution: string | null;
  aspectRatio: string | null;
  consent: boolean;
  photo: { data: Buffer; contentType: string } | null;
  additionalPhotos?: { data: Buffer; contentType: string }[];
  photoSlots?: number[];
  simulateFail: boolean;
  idempotencyKey: string | null;
}

export async function createGeneration(input: CreateGenerationInput): Promise<JobRecord> {
  if (!input.consent) throw new AppError("NO_CONSENT");
  if (!input.idempotencyKey) throw new AppError("MISSING_IDEMPOTENCY_KEY");

  const loadingScreen = input.templateId === gtaLoadingScreen.id;
  const nanoBananaImage = input.templateId === nanoBanana.id;
  const imageTemplate = loadingScreen || nanoBananaImage;
  if (!nanoBananaImage && !input.photo) throw new AppError("NO_FILE");
  const imagePrompt = nanoBananaImage ? parseNanoBananaPrompt(input.imagePrompt) : null;
  if (nanoBananaImage && !imagePrompt) throw new AppError("BAD_IMAGE_PROMPT");
  if (nanoBananaImage && !nanoBananaGenerationReady()) throw new AppError("IMAGE_GENERATION_NOT_CONFIGURED", 503);
  if (loadingScreen && !loadingScreenGenerationReady()) throw new AppError("IMAGE_GENERATION_NOT_CONFIGURED", 503);

  let template: VideoTemplate | undefined;
  if (!imageTemplate) {
    template = input.templateId ? getTemplate(input.templateId) : getActiveTemplate();
    if (!template) throw new AppError("TEMPLATE_INACTIVE");
    if (template.generationPaused) throw new AppError("GENERATION_TEMPORARILY_UNAVAILABLE", 503);
    try { template = withSpeedTransport(template, input.speedTransport); template = withFishCaption(template, parseFishCaption(template.id, input.fishCaptionEnabled, input.fishCaptionSubject, input.fishCaptionPronoun)); }
    catch (error) { throw new AppError(error instanceof Error ? error.message : "INVALID_CAPTION"); }
  }
  const templateId = template?.id ?? (nanoBananaImage ? nanoBanana.id : gtaLoadingScreen.id);
  const minPhotos = template?.minPhotos ?? (nanoBananaImage ? 0 : 1);
  const maxPhotos = template?.maxPhotos ?? 1;
  const photos = input.photo ? [input.photo, ...(input.additionalPhotos ?? [])] : [];
  if (nanoBananaImage && input.additionalPhotos?.length) throw new AppError("TOO_MANY_PHOTOS");
  if (photos.length < minPhotos) throw new AppError("NOT_ENOUGH_PHOTOS");
  if (photos.length > maxPhotos) throw new AppError("TOO_MANY_PHOTOS");
  const defaultPhotoSlots = photos.map((_, index) => index + 1);
  const photoSlots = input.photoSlots?.length ? input.photoSlots : defaultPhotoSlots;
  if (
    photoSlots.length !== photos.length ||
    photoSlots.some((slot) => !Number.isInteger(slot) || slot < 1 || slot > maxPhotos) ||
    new Set(photoSlots).size !== photoSlots.length ||
    (templateId === SHAKE_IT_OFF_TEMPLATE_ID && !photoSlots.includes(1)) ||
    (templateId !== SHAKE_IT_OFF_TEMPLATE_ID && templateId !== "babydoll-dance-ai" && templateId !== "ice-ice-baby-dance-ai" && templateId !== "jingle-bell-brazil-dance-ai" && templateId !== "wassup-in-a-minute-ai-v5" && templateId !== "jisoo-addicted-dance-ai" && templateId !== "tiny-desk-ai" && templateId !== "husband-emporium-ai" && photoSlots.some((slot, index) => slot !== index + 1)) ||
    (templateId === "husband-emporium-ai" && photoSlots.some((slot,i) => i > 0 && slot <= photoSlots[i-1])) ||
    (templateId === "tiny-desk-ai" && (photoSlots[0] !== 1 || photoSlots.some((slot, i) => i > 0 && slot <= photoSlots[i - 1])))
  ) {
    throw new AppError("PHOTO_SLOT_UNSUPPORTED");
  }
  const maxPhotoBytes = nanoBananaImage ? nanoBanana.maxPhotoBytes
    : loadingScreen ? GTA_LOADING_SCREEN_MAX_PHOTO_BYTES : MAX_IMAGE_BYTES;
  for (const photo of photos) {
    if (photo.data.byteLength > maxPhotoBytes) throw new AppError("FILE_TOO_LARGE");
    const detectedContentType = sniffImageContentType(photo.data);
    if (!detectedContentType) throw new AppError("BAD_FILE_TYPE");
    photo.contentType = detectedContentType;
  }

  // 档位归一化与校验全部在服务端完成:扣费金额只来自服务端价格配置,不信任前端数字
  const duration = imageTemplate ? null : normalizeDuration(input.duration);
  if (!imageTemplate && !duration) throw new AppError("BAD_DURATION");
  const imageResolution = nanoBananaImage && isNanoBananaResolution(input.resolution) ? input.resolution : null;
  const videoResolution = imageTemplate ? null : normalizeResolution(input.resolution);
  const resolution = loadingScreen ? gtaLoadingScreen.resolution : imageResolution ?? videoResolution;
  if (!resolution) throw new AppError("BAD_RESOLUTION");
  const imageAspectRatio = nanoBananaImage && isNanoBananaAspectRatio(input.aspectRatio) ? input.aspectRatio : null;
  const aspectRatio = loadingScreen ? gtaLoadingScreen.aspectRatio
    : nanoBananaImage ? imageAspectRatio : normalizeAspectRatio(input.aspectRatio);
  if (!aspectRatio) throw new AppError("BAD_ASPECT_RATIO");
  if (template && (!duration || !videoResolution || !isRealSpecSupported(template, duration, videoResolution))) {
    throw new AppError("SPEC_NOT_AVAILABLE");
  }
  // 不做拉伸适配:模板素材是什么方向就只开放什么比例
  if (template && !template.supportedAspectRatios.includes(aspectRatio)) throw new AppError("ASPECT_NOT_SUPPORTED");
  if (template && needsOutputPadding(template, aspectRatio)) {
    try { await assertVideoEncoderAvailable(); } catch { throw new AppError("GENERATION_TEMPORARILY_UNAVAILABLE", 503); }
  }

  if (input.idempotencyKey) {
    const existing = await store.findByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      if (existing.userId !== input.userId || existing.templateId !== templateId) throw new AppError("IDEMPOTENCY_KEY_CONFLICT", 409);
      return existing;
    }
  }

  // The charge comes only from the server-side quote for this template, output
  // duration and resolution. Reference/demo duration, resolution, model usage
  // and client-supplied prices are irrelevant. The quoted amount is stored on
  // the job row and drives reservation, settlement and refunds.
  const credits = imageResolution ? NANO_BANANA_IMAGE_CREDITS[imageResolution]
    : loadingScreen ? GTA_LOADING_SCREEN_CREDITS
    : template && duration && videoResolution ? getTemplateGenerationCredits(template.id, duration, videoResolution) : null;
  if (credits === null) throw new AppError("SPEC_NOT_AVAILABLE");
  let provider: VideoProvider | undefined;
  try {
    if (template) provider = await getProvider(template.providerOverride);
    else if (loadingScreen) provider = await getProvider("nanoapi");
  } catch (error) {
    if (error instanceof VideoProviderConfigurationError) {
      throw new AppError("VIDEO_PROVIDER_NOT_CONFIGURED", 503);
    }
    throw error;
  }
  const providerName = provider?.name ?? "replicate";
  const mock = provider?.mock ?? false;

  // 先做友好的快速拒绝；0004 的部分唯一索引负责封住并发竞态。
  if (!mock && (await store.findActiveRealByUser(input.userId))) {
    throw new AppError("GENERATION_ALREADY_IN_PROGRESS", 409);
  }
  try {
    if (template && duration) provider?.validateInput?.({ template, durationSeconds: duration, resolution, aspectRatio: providerAspectRatio(template, aspectRatio), photoCount: photos.length, photoSlots });
  } catch (error) {
    throw new AppError(error instanceof Error ? error.message : "PROVIDER_SPEC_NOT_SUPPORTED", 409);
  }
  if (!mock && template?.nanoApiFixedReferenceImages?.length) {
    try { await requireTemplateReferenceImages(template.nanoApiFixedReferenceImages); }
    catch { throw new AppError("REFERENCE_UNAVAILABLE", 503); }
  }

  // Image moderation must succeed before storage, credit reservation or a paid job.
  // Payment-provider availability is independent of generation and recovery.
  if (!mock) {
    const moderations = [];
    for (const photo of photos) moderations.push(await runNsfwDetection(photo));
    if (moderations.some((item) => item.verdict === "nsfw")) throw new AppError("IMAGE_NOT_ALLOWED", 400);
    const failedImage = moderations.find((item) => item.verdict === "unavailable");
    if (failedImage) {
      const failedIndex = moderations.findIndex((item) => item.verdict === "unavailable");
      const reason = failedImage.reason ?? "unknown";
      console.error(
        JSON.stringify({
          event: "image_moderation_unavailable",
          photoIndex: failedIndex + 1,
          reason,
          errorCode: failedImage.errorCode,
          httpStatus: failedImage.httpStatus,
          taskId: failedImage.taskId,
          taskStatus: failedImage.status,
        })
      );
      throw new AppError("IMAGE_MODERATION_UNAVAILABLE", 503);
    }

  }

  const jobId = crypto.randomUUID();
  const photoRefs: string[] = [];
  try {
    for (const [index, photo] of photos.entries()) {
      const ext = contentTypeToExt(photo.contentType);
      photoRefs.push(await putObject(
        BUCKETS.uploads,
        `${input.userId}/${jobId}-${index + 1}.${ext}`,
        photo.data,
        photo.contentType
      ));
    }
  } catch (error) {
    if (r2Configured) await Promise.all(photoRefs.map((ref) => deleteObject(ref).catch(() => {})));
    throw error;
  }
  const photoRef = photoRefs.length ? encodePhotoStorageRefs(photoRefs) : null;

  const job: JobRecord = {
    id: jobId,
    userId: input.userId,
    purchaseMode: "credits",
    oneTimeOrderId: null,
    templateId,
    quality: resolution,
    durationSeconds: duration,
    aspectRatio,
    // 本地测试身份:记录 0 实扣,失败路径据此跳过退款,任务行不产生虚假积分数字
    creditsCharged: isDevTestUser(input.userId) ? 0 : credits,
    creditsRefunded: 0,
    status: "queued",
    // Bind before inserting the row. A later admin switch only affects new jobs.
    provider: providerName,
    providerTaskId: null,
    errorCode: null,
    providerUsage: null,
    photoStorageRef: photoRef,
    resultAudioRef: null,
    resultSilentRef: null,
    posterRef: null,
    simulateFail: input.simulateFail,
    mock,
    idempotencyKey: input.idempotencyKey!,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // 预扣额度(原子、幂等);余额不足抛 InsufficientCreditsError
  if (!databaseConfigured) {
    try { await holdCredits(input.userId, job.creditsCharged, jobId); }
    catch (e) {
      if (r2Configured) await Promise.all(photoRefs.map((ref) => deleteObject(ref).catch(() => {})));
      throw e;
    }
  }
  try {
    await store.insert(job);
  } catch (e) {
    if (!databaseConfigured) await refundCredits(input.userId, job.creditsCharged, jobId);
    if (r2Configured) await Promise.all(photoRefs.map((ref) => deleteObject(ref).catch(() => {})));
    // 同一幂等键并发到达时返回已经创建的任务，不创建第二个 Provider 任务。
    const existing = await store.findByIdempotencyKey(input.idempotencyKey!);
    if (existing) {
      if (existing.userId === input.userId && existing.templateId === templateId) return existing;
      throw new AppError("IDEMPOTENCY_KEY_CONFLICT", 409);
    }
    if ((e as { code?: string })?.code === "23505") {
      throw new AppError("GENERATION_ALREADY_IN_PROGRESS", 409);
    }
    throw e;
  }

  let providerTaskId: string;
  try {
    if (nanoBananaImage && imagePrompt && imageResolution && imageAspectRatio) {
      const photoUrl = photoRef ? await createDownloadRedirect(photoRef, 600) : null;
      if (photoRef && !photoUrl) throw new Error("REPLICATE_PHOTO_SIGN_FAILED");
      providerTaskId = await createNanoBananaJob({
        prompt: imagePrompt,
        resolution: imageResolution,
        aspectRatio: imageAspectRatio,
        photoUrl: photoUrl ?? undefined,
      });
    } else if (loadingScreen) {
      providerTaskId = await createLoadingScreenJob(jobId, photoRefs[0]);
    } else if (template && provider && input.photo) {
      ({ providerTaskId } = await provider.createJob({
        photo: input.photo,
        photoStorageRef: photoRefs[0],
        additionalPhotoStorageRefs: photoRefs.slice(1),
        photoSlots,
        template,
        quality: resolution,
        durationSeconds: duration ?? undefined,
        resolution,
        aspectRatio: providerAspectRatio(template, aspectRatio),
        simulateFail: input.simulateFail,
        providerIdempotencyKey: job.id,
      }));
    } else {
      throw new Error("GENERATION_INPUT_INVALID");
    }
  } catch (e) {
    if (e instanceof Error && (
      e.message === "SEEAPI_CREATE_OUTCOME_UNKNOWN" ||
      e.message === PROVIDER_CREATE_OUTCOME_UNKNOWN
    )) {
      try {
        await store.update(jobId, { errorCode: "PROVIDER_CREATE_OUTCOME_UNKNOWN" });
      } catch (updateError) {
        console.error(JSON.stringify({
          event: "job_uncertain_state_persist_failed",
          jobId,
          provider: providerName,
          templateId,
          stage: "persist_uncertain_create_outcome",
          refunded: false,
          message: safeLogMessage(updateError),
        }));
      }
      console.error(JSON.stringify({
        event: "provider_create_outcome_unknown",
        jobId,
        provider: providerName,
        templateId,
        stage: "provider_create",
        refunded: false,
        message: safeLogMessage(e),
      }));
      throw new AppError("GENERATION_STATE_UNCERTAIN", 503);
    }
    // Provider 明确拒绝或创建失败：退款并终止。这里不包含已经拿到
    // providerTaskId 后的数据库保存错误，避免把已被上游接受的任务误退款。
    const errorMessage = safeLogMessage(e);
    console.error(JSON.stringify({
      event: "provider_create_failed",
      jobId,
      provider: providerName,
      templateId,
      stage: "provider_create",
      message: errorMessage,
    }));
    await refundCredits(input.userId, job.creditsCharged, jobId);
    if (imageTemplate) await Promise.all(photoRefs.map((ref) => deleteObject(ref).catch(() => {})));
    try {
      await store.update(jobId, {
        status: "failed",
        errorCode: e instanceof Error ? e.message.slice(0, 200) : "PROVIDER_CREATE_FAILED",
        creditsRefunded: job.creditsCharged,
        ...(imageTemplate && { photoStorageRef: null }),
      });
      await reportGeneration({ ...job, creditsRefunded: job.creditsCharged }, "generation_failed", "PROVIDER_CREATE_FAILED");
    } catch (updateError) {
      // 任务状态更新失败时记录日志,但已退款,不阻塞响应
      console.error(JSON.stringify({
        event: "job_failure_persist_failed",
        jobId,
        provider: providerName,
        templateId,
        stage: "persist_failure_after_refund",
        refunded: true,
        message: safeLogMessage(updateError),
      }));
    }
    throw new AppError("PROVIDER_CREATE_FAILED", 502);
  }

  try {
    await store.update(jobId, { providerTaskId });
  } catch (error) {
    // The provider has already returned a valid task ID. Do not refund or
    // submit again: either action can create a free or duplicate paid task.
    console.error(JSON.stringify({
      event: "provider_task_persist_failed",
      jobId,
      provider: providerName,
      templateId,
      stage: "persist_provider_task_id",
      refunded: false,
      message: safeLogMessage(error),
    }));
    throw new AppError("GENERATION_STATE_UNCERTAIN", 503);
  }

  await reportGeneration(job, "generation_started");
  const created = await store.get(jobId);
  return created ?? job;
}

export async function getOwnedJob(jobId: string, userId: string): Promise<JobRecord | null> {
  const job = await store.get(jobId);
  if (!job || job.userId !== userId) return null;
  return job;
}

export async function getLatestOwnedRealJob(userId: string): Promise<JobRecord | null> {
  return store.findLatestRealByUser(userId);
}

export async function listOwnedRealJobs(
  userId: string,
  page: number,
  pageSize: number
) {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(20, Math.max(1, Math.floor(pageSize)));
  return store.listRealByUser(userId, (safePage - 1) * safePageSize, safePageSize);
}

/**
 * 后台回收的唯一入口。数据库 RPC 用租约 + SKIP LOCKED 原子认领任务；
 * 单次只处理少量任务并给所有外部请求设置超时，绝不在 Vercel 请求中长期等待。
 */
export async function recoverActiveRealJobs(
  limit = RECOVERY_BATCH_LIMIT
): Promise<RecoveryBatchSummary> {
  if (!databaseConfigured) throw new Error("JOB_RECOVERY_REQUIRES_DATABASE");
  const workerToken = crypto.randomUUID();
  return runRecoveryBatch({
    workerToken,
    limit: Math.min(5, Math.max(1, Math.floor(limit))),
    leaseSeconds: RECOVERY_LEASE_SECONDS,
    claim: (token, batchLimit, leaseSeconds) =>
      store.claimActiveRealJobs(token, batchLimit, leaseSeconds),
    advance: advanceJob,
    release: (jobId, token) => store.releaseRecoveryLease(jobId, token),
    onError(error, phase) {
      if (phase === "release") {
        console.error(
          "job recovery lease release error",
          error instanceof Error ? error.message.slice(0, 120) : "UNKNOWN"
        );
      } else {
        console.error(
          "job recovery error",
          error instanceof Error ? error.message.slice(0, 200) : "UNKNOWN"
        );
      }
    },
  });
}

export async function advanceJob(job: JobRecord): Promise<JobRecord> {
  if (job.status === "succeeded" || job.status === "failed") {
    await reportGeneration(job, job.status === "succeeded" ? "generation_succeeded" : "generation_failed", job.errorCode ?? undefined);
    return job;
  }

  const age = Date.now() - new Date(job.createdAt).getTime();
  if (!job.providerTaskId) return failJob(job, "MISSING_PROVIDER_TASK");
  await reportGeneration(job, "generation_started");
  let poll: ProviderPollResult;
  try {
    if (job.templateId === nanoBanana.id && job.provider === "replicate") {
      poll = await pollNanoBananaJob(job.providerTaskId);
    } else {
      const provider = getProviderForJob(job.mock, job.provider);
      poll = job.templateId === gtaLoadingScreen.id
        ? await pollLoadingScreenJob(job.providerTaskId)
        : await provider.pollTask(job.providerTaskId);
    }
  } catch (e) {
    // 查询瞬时失败不判定任务失败,保留状态等待下次轮询
    console.error(JSON.stringify({
      event: "provider_poll_failed",
      jobId: job.id,
      provider: job.provider,
      templateId: job.templateId,
      stage: "provider_poll",
      message: safeLogMessage(e),
    }));
    return job;
  }

  if (poll.state === "queued" || poll.state === "processing") {
    // A long-running task is still owned by the same upstream provider. Never
    // turn an observed queued/processing state into a refund or a new submit.
    const status = poll.state === "queued" ? "queued" : "processing";
    const errorCode = age > PROVIDER_CONFIRMATION_THRESHOLD_MS
      ? "PROVIDER_CONFIRMATION_PENDING"
      : null;
    await store.update(job.id, { status, errorCode });
    if (job.purchaseMode === "one_time" && job.oneTimeOrderId) {
      await markOneTimeWorkflow(job.oneTimeOrderId, status);
    }
    return { ...job, status, errorCode };
  }

  if (poll.state === "failed") {
    const providerUsage = toProviderUsage(poll.usage, job.quality);
    if (providerUsage) await store.update(job.id, { providerUsage });
    return failJob(job, poll.errorCode || "PROVIDER_FAILED");
  }

  // Upstream succeeded. Delivery and settlement remain retryable and must not
  // be converted into a provider failure or refund.
  let refs: { audio: string | null; silent: string | null; poster: string | null };
  try {
    refs = await persistResults(poll.resultUrl!, job, job.mock);
  } catch (e) {
    console.error("persist results retryable error", safeLogMessage(e));
    await store.update(job.id, {
      status: "processing",
      errorCode: "RESULT_DELIVERY_PENDING",
      providerUsage: toProviderUsage(poll.usage, job.quality),
    }).catch((updateError) => console.error("result delivery state persist error", safeLogMessage(updateError)));
    return (await store.get(job.id)) ?? { ...job, status: "processing", errorCode: "RESULT_DELIVERY_PENDING" };
  }

  try {
    // Credit commit is idempotent and must finish before the job leaves the
    // recoverable set. A transient commit error is retried by the same job.
    if (job.purchaseMode === "credits" && job.userId) {
      await commitCredits(job.userId, job.creditsCharged, job.id);
    }
    await store.update(job.id, {
      status: "succeeded",
      errorCode: null,
      resultAudioRef: refs.audio,
      resultSilentRef: refs.silent,
      posterRef: refs.poster,
      photoStorageRef: null,
      providerUsage: toProviderUsage(poll.usage, job.quality),
    });
    if (job.purchaseMode === "one_time") {
      try {
        await completeOneTimeGeneration(job.id);
      } catch (error) {
        // The entitlement function requires a succeeded job. Put the job back
        // into the recoverable set if that finalization fails transiently.
        await store.update(job.id, { status: "processing", errorCode: "ENTITLEMENT_FINALIZATION_PENDING" });
        throw error;
      }
    }
    await reportGeneration(job, "generation_succeeded");
    if (r2Configured && job.photoStorageRef) {
      await Promise.all(decodePhotoStorageRefs(job.photoStorageRef).map((ref) => deleteObject(ref).catch(() => {})));
    }
    return (await store.get(job.id)) ?? job;
  } catch (e) {
    console.error("result settlement retryable error", safeLogMessage(e));
    await store.update(job.id, {
      status: "processing",
      errorCode: "RESULT_SETTLEMENT_PENDING",
      resultAudioRef: refs.audio,
      resultSilentRef: refs.silent,
      posterRef: refs.poster,
      providerUsage: toProviderUsage(poll.usage, job.quality),
    }).catch((updateError) => console.error("result settlement state persist error", safeLogMessage(updateError)));
    return (await store.get(job.id)) ?? { ...job, status: "processing", errorCode: "RESULT_SETTLEMENT_PENDING" };
  }
}

/** 记录模型真实计费秒数与人民币成本估算(利润核算);mock 或缺 usage 时为 null */
function toProviderUsage(
  usage: ProviderPollResult["usage"] | undefined,
  resolution: string
): ProviderUsage | null {
  if (!usage) return null;
  if (usage.provider === "seeapi") {
    return {
      provider: "seeapi",
      consumedProviderCredits: usage.consumedProviderCredits,
      refundedProviderCredits: usage.refundedProviderCredits,
    };
  }
  // NanoAPI reports USD, not FaceOnTrend credits. Stored for cost audit only;
  // the amount charged to the user stays durationSeconds * 10 from the server.
  if (usage.provider === "nanoapi") {
    return {
      provider: "nanoapi",
      frozenUsd: usage.frozenUsd,
      chargedUsd: usage.chargedUsd,
      refundedUsd: usage.refundedUsd,
      billedSeconds: usage.billedSeconds,
    };
  }
  if (typeof usage.duration !== "number") return { provider: "bailian" };
  const normalized = normalizeResolution(resolution) ?? "720P";
  const perSecond = PROVIDER_CNY_PER_SECOND[normalized];
  if (typeof perSecond !== "number") return { provider: "bailian" };
  return { ...usage, provider: "bailian", costCnyEstimate: Math.round(usage.duration * perSecond * 100) / 100 };
}

async function failJob(job: JobRecord, code: string): Promise<JobRecord> {
  if (job.purchaseMode === "one_time") {
    await store.update(job.id, { status: "failed", errorCode: code.slice(0, 200) });
    await releaseOneTimeGeneration(job.id);
    await reportGeneration(job, "generation_failed", code);
    return (await store.get(job.id)) ?? job;
  }
  if (!job.userId) throw new Error("CREDIT_JOB_OWNER_MISSING");
  const refund = job.creditsCharged - job.creditsRefunded;
  if (refund > 0 || (getImageTemplate(job.templateId) && job.photoStorageRef)) {
    if (refund > 0) await refundCredits(job.userId, refund, job.id);
    if (r2Configured && job.photoStorageRef) {
      await Promise.all(decodePhotoStorageRefs(job.photoStorageRef).map((ref) => deleteObject(ref).catch(() => {})));
    }
    await store.update(job.id, {
      status: "failed",
      errorCode: code.slice(0, 200),
      creditsRefunded: job.creditsCharged,
      photoStorageRef: null,
    });
  } else {
    await store.update(job.id, { status: "failed", errorCode: code.slice(0, 200) });
  }
  await reportGeneration({ ...job, creditsRefunded: job.creditsCharged }, "generation_failed", code);
  return (await store.get(job.id)) ?? job;
}

async function persistResults(
  resultUrl: string,
  job: JobRecord,
  isMock: boolean
): Promise<{ audio: string | null; silent: string | null; poster: string | null }> {
  if (isMock || resultUrl.startsWith("sample:")) {
    // Mock:直接引用 public/samples 下的样例文件
    return {
      audio: resultUrl,
      silent: "sample:samples/mock-result-silent.mp4",
      poster: "sample:samples/mock-poster.jpg",
    };
  }

  const base = job.userId ? `${job.userId}/${job.id}` : `one-time/${job.oneTimeOrderId}/${job.id}`;
  if (getImageTemplate(job.templateId)) {
    const path = `${base}-poster.png`;
    if (await objectExists(BUCKETS.results, path)) {
      return { audio: null, silent: null, poster: privateObjectRef(BUCKETS.results, path) };
    }
    const source = new URL(resultUrl);
    const fromReplicate = job.templateId === nanoBanana.id;
    if (fromReplicate ? !isReplicateImageResultUrl(resultUrl) : source.origin !== "https://cdn.nanoapi.ai") {
      throw new Error("IMAGE_RESULT_HOST_INVALID");
    }
    const res = await fetch(source, { redirect: "error", signal: AbortSignal.timeout(60_000) });
    const maxBytes = (fromReplicate ? 64 : 8) * 1024 * 1024;
    if (!res.ok || !res.body || Number(res.headers.get("content-length")) > maxBytes) {
      await res.body?.cancel();
      throw new Error("PNG_DOWNLOAD_FAILED");
    }
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          throw new Error("PNG_TOO_LARGE");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const downloaded = Buffer.concat(chunks, total);
    const image = fromReplicate ? await replicateImageToPng(downloaded) : downloaded;
    if (sniffImageContentType(image) !== "image/png") throw new Error("PNG_INVALID");
    const poster = await putObject(BUCKETS.results, path, image, "image/png");
    return { audio: null, silent: null, poster };
  }
  const objectPath = `${base}-audio.mp4`;
  if (await objectExists(BUCKETS.results, objectPath)) {
    return { audio: privateObjectRef(BUCKETS.results, objectPath), silent: null, poster: null };
  }

  // Stream the provider MP4 to a deterministic private key. If the upload
  // succeeds but the following DB write is lost, the next recovery run sees
  // the object and finalizes without downloading or uploading it again.
  const template = getTemplate(job.templateId);
  const ratio = job.aspectRatio;
  const padding = template && isAspectRatio(ratio) && needsOutputPadding(template, ratio);
  const res = await fetch(resultUrl, { signal: AbortSignal.timeout(padding ? 60_000 : 5 * 60_000) });
  if (!res.ok) throw new Error(`DOWNLOAD_RESULT_${res.status}`);
  const audioRef = padding && isAspectRatio(ratio)
    ? await putObject(BUCKETS.results, objectPath, await padOutputVideo(res, ratio, job.quality), "video/mp4")
    : await putResponseObject(BUCKETS.results, objectPath, res, "video/mp4");
  return { audio: audioRef, silent: null, poster: null };
}
