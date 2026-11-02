import { getTemplate, requiresReferenceVideo } from "../config/video.ts";
import { MAX_GUEST_UPLOAD_BYTES } from "./uploadLimits.ts";
export { MAX_GUEST_UPLOAD_BYTES, MAX_GUEST_REQUEST_BYTES } from "./uploadLimits.ts";

// Shared by checkout and paid upload. Homepage visibility is not purchase readiness.
export function requireOneTimeTemplate(templateId: string, duration: number, resolution: string, aspectRatio: string) {
  const template = getTemplate(templateId);
  if (!template || !template.prompt.trim() ||
      !template.durationSeconds.includes(duration) ||
      !template.resolutions.some((item) => item === resolution) ||
      !template.aspectRatios.some((item) => item === aspectRatio)) {
    throw new Error("TEMPLATE_NOT_READY");
  }
  if (requiresReferenceVideo(template.generationMode) && !template.referenceByDuration[duration]) throw new Error("TEMPLATE_NOT_READY");
  // The fixed-price Pass only covers a template's standard tier. Tiered
  // templates sell their other resolutions through Credits only.
  if (template.provider === "nanoapi" && resolution !== "720P") throw new Error("ONE_TIME_720P_ONLY");
  return template;
}

export function validateGuestFiles(files: readonly { size: number }[], minPhotos: number, maxPhotos: number, consent: boolean) {
  if (!consent) throw new Error("NO_CONSENT");
  if (!files.length || files.some((file) => file.size < 1)) throw new Error("NO_FILE");
  if (files.length < minPhotos) throw new Error("NOT_ENOUGH_PHOTOS");
  if (files.length > maxPhotos) throw new Error("TOO_MANY_PHOTOS");
  if (files.some((file) => file.size > 5 * 1024 * 1024) || files.reduce((sum, file) => sum + file.size, 0) > MAX_GUEST_UPLOAD_BYTES) throw new Error("FILE_TOO_LARGE");
}

export function requireGuestModeration(images: readonly { verdict: string }[], prompt: { verdict: string }) {
  if (images.some((image) => image.verdict === "nsfw")) throw new Error("IMAGE_NOT_ALLOWED");
  if (!images.length || images.some((image) => image.verdict !== "normal")) throw new Error("MODERATION_UNAVAILABLE");
  if (prompt.verdict === "block") throw new Error("PROMPT_NOT_ALLOWED");
  if (prompt.verdict !== "allow") throw new Error(prompt.verdict === "review" ? "PROMPT_REVIEW_REQUIRED" : "MODERATION_UNAVAILABLE");
}
