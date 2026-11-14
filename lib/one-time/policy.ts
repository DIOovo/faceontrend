import { generationTemplates } from "../config/generationTemplates.ts";
import { getTemplate } from "../config/video.ts";
import { findReferenceVersion } from "../config/referenceVersions.ts";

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
