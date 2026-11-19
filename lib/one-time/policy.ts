import { generationTemplates } from "../config/generationTemplates.ts";
import { getTemplate } from "../config/video.ts";
import { findReferenceVersion } from "../config/referenceVersions.ts";
import type { OneTimeOrder } from "./store";

export function standardOneTimeSpec(templateId: string) {
  const template = getTemplate(templateId);
  if (!template) throw new Error("TEMPLATE_NOT_READY");
  const parent = findReferenceVersion(templateId)?.parent ?? generationTemplates.find(t => t.id === templateId);
  const durations = parent?.referenceVersions?.length ? parent?.referenceVersions.map(v => v.duration) : template.durationSeconds;
  return { resolution: "720P" as const, duration: Math.min(...durations) };
}
export function requireStandardOneTimeSpec(templateId: string, duration: number, resolution: string) {
  const spec = standardOneTimeSpec(templateId);
  if (resolution !== spec.resolution || duration !== spec.duration) throw new Error("ONE_TIME_SPEC_NOT_AVAILABLE");
  return spec;
}

export function oneTimeUploadDuration(order: Pick<OneTimeOrder,
  "templateId" | "durationSeconds" | "paymentStatus" | "entitlementStatus" | "deliveryMode" | "uploadAfterPayment"
>) {
  // The owner replaced the only James Bond reference. Let unused browser passes
  // retry with the replacement while keeping historical job specs intact.
  if (order.templateId === "james-bond-reveal-ai" && order.durationSeconds === 26 &&
      order.paymentStatus === "paid" && order.entitlementStatus === "available" &&
      order.deliveryMode === "browser" && order.uploadAfterPayment) {
    return standardOneTimeSpec(order.templateId).duration;
  }
  return order.durationSeconds;
}
