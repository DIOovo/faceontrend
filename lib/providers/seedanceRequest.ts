import { isAspectRatio } from "../config/aspectRatios.ts";
import type { AspectRatio } from "../config/aspectRatios.ts";
import { assertPublicMediaUrl, toNanoApiResolution } from "./nanoapiRequest.ts";

export const SEEDANCE_MODEL = "seedance-2.5" as const;

/** Photo-guided generation; unlike Genjutsu, output length is explicit. */
export function buildSeedanceRequestBody(input: {
  imageUrls: readonly string[];
  fixedImageUrls?: readonly string[];
  videoUrl?: string;
  minImages?: number;
  maxImages?: number;
  prompt: string;
  duration: number;
  resolution: string;
  aspectRatio: AspectRatio;
  audio: boolean;
}) {
  const minImages = input.minImages ?? 1;
  const maxImages = Math.min(input.maxImages ?? 1, 30);
  if (input.imageUrls.length < minImages || input.imageUrls.length > maxImages) {
    throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  }
  const imageUrls = [...input.imageUrls, ...(input.fixedImageUrls ?? [])];
  if (imageUrls.length > 30) throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  if (!Number.isInteger(input.duration) || input.duration < 4 || input.duration > 30) throw new Error("NANOAPI_DURATION_INVALID");
  if (!isAspectRatio(input.aspectRatio)) throw new Error("NANOAPI_ASPECT_RATIO_INVALID");
  const prompt = input.prompt.trim();
  if (!prompt || prompt.length > 8000) throw new Error("NANOAPI_PROMPT_INVALID");
  return {
    model: SEEDANCE_MODEL,
    mode: "reference_to_video" as const,
    image_urls: imageUrls.map(url => assertPublicMediaUrl(url, "IMAGE")),
    ...(input.videoUrl ? { video_urls: [assertPublicMediaUrl(input.videoUrl, "VIDEO")] } : {}),
    prompt: prompt.replace(/\bFormat:\s*(?:9:16|16:9)(?=[,\s])/g, `Format: ${input.aspectRatio}`),
    duration: input.duration,
    resolution: toNanoApiResolution(input.resolution),
    aspect_ratio: input.aspectRatio,
    generate_audio: input.audio,
  };
}
