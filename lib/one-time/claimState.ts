export const PAYMENT_TERMINAL = new Set(["failed", "cancelled", "canceled", "refunded", "expired"]);
export function shouldPollClaim(status: { paymentStatus?: string; workflowStatus?: string; error?: string }) {
  return status.error !== "NOT_FOUND" && !PAYMENT_TERMINAL.has(status.paymentStatus ?? "") && !["completed", "delivered", "generation_failed", "action_required", "expired"].includes(status.workflowStatus ?? "");
}
export function submissionFailure(code?: string) {
  if (code === "SPEC_NOT_AVAILABLE" || code === "TEMPLATE_NOT_READY") return "This template’s One-Time Pass settings are unavailable. Your pass remains available.";
  if (code === "PROVIDER_CREATE_OUTCOME_UNKNOWN" || code === "SEEAPI_CREATE_OUTCOME_UNKNOWN") return submissionFailure("GENERATION_STATE_UNCERTAIN");
  if (code === "INVALID_CAPTION") return "Enter a subject of up to 40 letters, numbers, spaces, hyphens or apostrophes and choose he or she.";
  if (code === "INVALID_EMAIL") return "Enter a valid email address.";
  if (code === "FILE_TOO_LARGE") return "Choose smaller photos. The combined upload must be 4 MiB or less.";
  if (code === "BAD_FILE_TYPE") return "Choose a JPG, PNG or WebP photo that opens correctly on your device.";
  if (code === "REFERENCE_UNAVAILABLE") return "This template’s reference video is temporarily unavailable. Your pass remains available.";
  if (["NOT_ENOUGH_PHOTOS", "NO_FILE", "UPLOAD_REQUIRED"].includes(code ?? "")) return "Choose the required photos in subject order, then submit again.";
  if (code === "RATE_LIMITED") return "Too many upload attempts. Wait a while before trying again. Your pass is still available.";
  if (["IMAGE_NOT_ALLOWED", "PROMPT_NOT_ALLOWED", "MODERATION_UNAVAILABLE"].includes(code ?? "")) return "The safety check could not approve these photos. No generation was started. Choose authorized photos or try again later; your pass remains available.";
  if (code === "PROMPT_REVIEW_REQUIRED") return "This request needs a safety review. No generation was started and your pass remains available. Contact support before retrying.";
  if (code === "GENERATION_STATE_UNCERTAIN") return "We could not confirm the generation status. Do not submit again: this order is paused for support review to prevent a duplicate run.";
  if (code === "ENTITLEMENT_NOT_AVAILABLE") return "This pass may already have a task in progress. We’re checking the order status; do not start another purchase.";
  if (code === "PAYMENT_NOT_CONFIRMED") return "Payment has not been confirmed yet. We’re checking your order. Please do not pay again.";
  if (code === "ENTITLEMENT_EXPIRED") return "This unused pass has expired. Contact support with your payment receipt.";
  if (code === "NOT_FOUND") return "This order cannot be accessed in this browser. Open Guest orders here, or contact support with your receipt.";
  if (code === "VIDEO_PROVIDER_NOT_CONFIGURED" || code === "GENERATION_TEMPORARILY_UNAVAILABLE") return "Video generation is temporarily unavailable. Please try again later. Your paid pass remains available.";
  if (code?.startsWith("SEEAPI_") || code === "PROVIDER_SPEC_NOT_SUPPORTED") return "The video provider could not accept this template format. Your pass remains available. Contact support before retrying.";
  return "We couldn’t confirm whether generation started. We’re checking your order. Check its status before trying again; do not pay again.";
}
