import "server-only";
import { generationTemplates } from "../config/generationTemplates";
import { oneTimeCheckoutReady } from "../config/oneTime";
export function oneTimeTemplateOptions() {
  return generationTemplates.filter(t => t.display.publicPage !== false && oneTimeCheckoutReady(t.id)).map(t => ({ id: t.id, name: t.display.title, durations: t.durationSeconds, resolutions: t.resolutions, aspectRatio: t.aspectRatios[0], versions: t.referenceVersions?.map(v => ({id: v.id, label: v.label, duration: v.duration, aspectRatio: v.aspectRatio})) }));
}
