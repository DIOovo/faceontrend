import { gtaLoadingScreen } from "./gtaLoadingScreen.ts";

export const nanoBanana = {
  id: "nano-banana-3-image",
  title: "Nano Banana 3",
  href: "/nano-banana-image-generator",
  videoHref: "/nano-banana-video",
  model: "google/nano-banana-3",
  resolutions: ["1K", "2K", "4K"],
  aspectRatios: ["1:1", "9:16", "16:9"],
  maxPromptLength: 2000,
  maxPhotoBytes: 4 * 1024 * 1024,
} as const;

export type NanoBananaResolution = (typeof nanoBanana.resolutions)[number];
export type NanoBananaAspectRatio = (typeof nanoBanana.aspectRatios)[number];

export function parseNanoBananaPrompt(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const prompt = value.trim();
  return prompt && prompt.length <= nanoBanana.maxPromptLength ? prompt : null;
}

export function isNanoBananaResolution(value: unknown): value is NanoBananaResolution {
  return nanoBanana.resolutions.some((resolution) => resolution === value);
}

export function isNanoBananaAspectRatio(value: unknown): value is NanoBananaAspectRatio {
  return nanoBanana.aspectRatios.some((aspectRatio) => aspectRatio === value);
}

export function getImageTemplate(id: string) {
  if (id === nanoBanana.id) return nanoBanana;
  if (id === gtaLoadingScreen.id) return gtaLoadingScreen;
  return undefined;
}
