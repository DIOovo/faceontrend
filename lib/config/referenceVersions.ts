import { generationTemplates } from "./generationTemplates.ts";

/** Exact generation IDs only. These are not additional public page routes. */
export function findReferenceVersion(id: string | null | undefined) {
  if (!id) return undefined;
  for (const parent of generationTemplates) {
    if (parent.display.publicPage === false) continue;
    const version = parent.referenceVersions?.find(item => item.id === id);
    if (version) return { parent, version };
  }
  return undefined;
}
