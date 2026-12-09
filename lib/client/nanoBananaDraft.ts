import {
  isNanoBananaAspectRatio,
  isNanoBananaResolution,
  nanoBanana,
  type NanoBananaAspectRatio,
  type NanoBananaResolution,
} from "../config/nanoBanana.ts";

export type NanoBananaDraft = {
  prompt: string;
  resolution: NanoBananaResolution;
  aspectRatio: NanoBananaAspectRatio;
  hasReferencePhoto: boolean;
};

const key = "faceontrend:nano-banana:login-draft";
const ttl = 30 * 60 * 1000;

export const emptyNanoBananaDraft: NanoBananaDraft = {
  prompt: "",
  resolution: "1K",
  aspectRatio: "1:1",
  hasReferencePhoto: false,
};

export function saveNanoBananaDraft({ prompt, resolution, aspectRatio, hasReferencePhoto }: NanoBananaDraft) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ prompt, resolution, aspectRatio, hasReferencePhoto, savedAt: Date.now() }));
  } catch {
    // Sign-in stays available when this browser blocks session storage.
  }
}

export function clearNanoBananaDraft() {
  try { sessionStorage.removeItem(key); } catch { /* Optional browser storage. */ }
}

export function loadNanoBananaDraft(now = Date.now()): NanoBananaDraft | null {
  try {
    const stored = sessionStorage.getItem(key);
    if (!stored) return null;
    const value: unknown = JSON.parse(stored);
    if (value && typeof value === "object") {
      const { prompt, resolution, aspectRatio, hasReferencePhoto, savedAt } = value as Record<string, unknown>;
      if (
        typeof prompt === "string" && prompt.length <= nanoBanana.maxPromptLength &&
        isNanoBananaResolution(resolution) && isNanoBananaAspectRatio(aspectRatio) &&
        typeof hasReferencePhoto === "boolean" &&
        typeof savedAt === "number" && Number.isFinite(savedAt) && savedAt <= now && now - savedAt < ttl
      ) return { prompt, resolution, aspectRatio, hasReferencePhoto };
    }
  } catch {
    // A corrupt draft or blocked storage shouldn't prevent using the tool.
  }
  clearNanoBananaDraft();
  return null;
}
