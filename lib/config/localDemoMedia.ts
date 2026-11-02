import { generationTemplates } from "./generationTemplates.ts";

/** Optional local display media derived from the same template registry. */
export const localDemoMedia = Object.fromEntries(
  generationTemplates
    .filter((template) => template.display.localDemo)
    .map((template) => [template.id, template.display.localDemo!])
) as Record<string, { sourceFile: string; posterSeconds: number }>;
