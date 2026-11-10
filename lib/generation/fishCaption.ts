export type FishCaption = { enabled: boolean; subject: string; pronoun: "he" | "she" };
export const DEFAULT_FISH_CAPTION: FishCaption = { enabled: false, subject: "Grandpa", pronoun: "he" };

export function parseFishCaption(templateId: string, enabled: unknown, subject: unknown, pronoun: unknown): string | null {
  if (enabled !== true && enabled !== "true") return null;
  if (templateId !== "fish-cutting-meme-ai") throw new Error("CAPTION_NOT_SUPPORTED");
  if (typeof subject !== "string" || !/^[\p{L}\p{N}][\p{L}\p{N} '\u2019-]{0,39}$/u.test(subject.trim()) || (pronoun !== "he" && pronoun !== "she")) throw new Error("INVALID_CAPTION");
  return `POV: ${subject.trim()} said ${pronoun}'d handle dinner`;
}

/** Request-local clone: registry prompts and other templates never change. */
export function withFishCaption<T extends { id: string; wan3Prompt: string }>(template: T, caption: string | null): T {
  if (!caption) return template;
  if (template.id !== "fish-cutting-meme-ai" || !/^POV: [\p{L}\p{N}][\p{L}\p{N} '\u2019-]{0,39} said (he|she)'d handle dinner$/u.test(caption)) throw new Error("INVALID_CAPTION");
  return { ...template, wan3Prompt: template.wan3Prompt.replace("unrelated scenes, captions, logos or watermarks", "unrelated scenes, logos or watermarks") + ` Render only this exact caption as an on-screen meme overlay: ${JSON.stringify(caption)}. Use large bold white letters with a black outline, horizontally centered near the top with safe margins. Wrap into two lines if needed. Keep the caption readable throughout without covering the cook's face or the cutting action. Do not add any other text. Keep all scene, motion, subject and audio instructions unchanged.` };
}
