import { accessibleOneTimeOrder } from "@/lib/one-time/access";
import { isUnassignedOneTime, STANDARD_ONE_TIME_TEMPLATE } from "@/lib/one-time/universal";
import { NextRequest } from "next/server";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";
import { startLegacyEmailOneTimeGeneration, startOneTimeGeneration } from "@/lib/one-time/generation";
import { getJobStore } from "@/lib/jobs/store";
import { uploadAndStartOneTimeGeneration } from "@/lib/one-time/upload";
import { MAX_GUEST_REQUEST_BYTES } from "@/lib/one-time/validation";
import { getTemplate } from "@/lib/config/templates";
import { oneTimeUploadDuration } from "@/lib/one-time/policy";

export const maxDuration = 120;

export async function GET(req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const result = await accessibleOneTimeOrder(req, orderId);
  if (!result) return privateNoStoreJson({ error: "NOT_FOUND" }, { status: 404 });
  const { order } = result;
  const job = order.currentGenerationJobId ? await getJobStore().get(order.currentGenerationJobId) : null;
  const ready = order.entitlementStatus === "consumed" && job?.status === "succeeded" && Boolean(job.resultAudioRef);
  return privateNoStoreJson({
    orderId: order.id,
    paymentStatus: order.paymentStatus,
    entitlementStatus: order.entitlementStatus,
    workflowStatus: order.workflowStatus,
    deliveryMode: order.deliveryMode,
    deliveryStatus: order.deliveryStatus,
    hasEmail: Boolean(order.contactEmail),
    uploadAfterPayment: order.uploadAfterPayment,
    durationSeconds: oneTimeUploadDuration(order),
    resolution: order.resolution,
    templateId: isUnassignedOneTime(order.templateId) ? undefined : order.templateId,
    standardOneTime: order.templateId === STANDARD_ONE_TIME_TEMPLATE,
    needsTemplateSelection: isUnassignedOneTime(order.templateId),
    minPhotos: getTemplate(order.templateId)?.minPhotos ?? 1,
    maxPhotos: getTemplate(order.templateId)?.maxPhotos ?? 1,
    jobId: order.currentGenerationJobId,
    jobStatus: job?.status ?? null,
    result: ready ? {
      videoUrl: `/api/one-time/download/${order.id}`,
      downloadUrl: `/api/one-time/download/${order.id}?download=1`,
    } : null,
  });
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const result = await accessibleOneTimeOrder(req, orderId);
  if (!result) return privateNoStoreJson({ error: "NOT_FOUND" }, { status: 404 });
  if (result.order.paymentStatus !== "paid") return privateNoStoreJson({ error: "PAYMENT_NOT_CONFIRMED" }, { status: 409 });
  try {
    let job;
    if (result.order.uploadAfterPayment) {
      if (!req.headers.get("content-type")?.startsWith("multipart/form-data")) throw new Error("UPLOAD_REQUIRED");
      if (Number(req.headers.get("content-length")) > MAX_GUEST_REQUEST_BYTES) throw new Error("FILE_TOO_LARGE");
      const reader = req.body?.getReader();
      if (!reader) throw new Error("NO_FILE");
      let bytes = 0;
      const chunks: Uint8Array[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_GUEST_REQUEST_BYTES) { await reader.cancel(); throw new Error("FILE_TOO_LARGE"); }
        chunks.push(value);
      }
      const form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": req.headers.get("content-type")! } }).formData();
      job = await uploadAndStartOneTimeGeneration(result.order, form);
    } else {
      const body = await req.json().catch(() => null) as { email?: unknown } | null;
      job = result.order.deliveryMode === "email"
        ? await startLegacyEmailOneTimeGeneration(orderId, result.sessionHash, typeof body?.email === "string" ? body.email : "")
        : await startOneTimeGeneration(orderId, result.sessionHash);
    }
    return privateNoStoreJson({ jobId: job.id, status: job.status });
  } catch (error) {
    const code = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = ["INVALID_TRANSPORT","TRANSPORT_NOT_SUPPORTED","INVALID_CAPTION","CAPTION_NOT_SUPPORTED","INVALID_EMAIL","NO_FILE","NO_CONSENT","BAD_FILE_TYPE","NOT_ENOUGH_PHOTOS","TOO_MANY_PHOTOS","PHOTO_SLOT_UNSUPPORTED","UPLOAD_REQUIRED","IMAGE_NOT_ALLOWED","PROMPT_NOT_ALLOWED","SPEC_NOT_AVAILABLE"].includes(code) ? 400
      : code === "FILE_TOO_LARGE" ? 413
      : code === "RATE_LIMITED" ? 429
      : code.startsWith("SEEAPI_") || ["PAYMENT_NOT_CONFIRMED","ENTITLEMENT_NOT_AVAILABLE","TEMPLATE_NOT_READY","ENTITLEMENT_EXPIRED","PROVIDER_SPEC_NOT_SUPPORTED","TEMPLATE_SELECTION_REQUIRED"].includes(code) ? 409
        : ["GENERATION_TEMPORARILY_UNAVAILABLE","MODERATION_UNAVAILABLE","PROMPT_REVIEW_REQUIRED","VIDEO_PROVIDER_NOT_CONFIGURED","GENERATION_STATE_UNCERTAIN","REFERENCE_UNAVAILABLE"].includes(code) ? 503
          : 500;
    const safeCode = /^[A-Z][A-Z0-9_]{2,79}$/.test(code) ? code : "INTERNAL_ERROR";
    console.warn("one_time_submission_failed", { orderId, templateId: result.order.templateId, code: safeCode, status });
    return privateNoStoreJson({ error: safeCode }, { status });
  }
}
