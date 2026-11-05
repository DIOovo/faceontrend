import { assertPublicMediaUrl, toNanoApiResolution } from "./nanoapiRequest.ts";

export const SEEDANCE_MODEL = "seedance-2.5" as const;

/** Photo-guided generation; unlike Genjutsu, output length is explicit. */
export function buildSeedanceRequestBody(input: {
  imageUrls: readonly string[];
  prompt: string;
  duration: number;
  resolution: string;
  aspectRatio: "9:16" | "16:9";
  audio: boolean;
}) {
  if (input.imageUrls.length !== 1) throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  if (!Number.isInteger(input.duration) || input.duration < 4 || input.duration > 30) throw new Error("NANOAPI_DURATION_INVALID");
  if (!["9:16", "16:9"].includes(input.aspectRatio)) throw new Error("NANOAPI_ASPECT_RATIO_INVALID");
  const prompt = input.prompt.trim();
  if (!prompt || prompt.length > 8000) throw new Error("NANOAPI_PROMPT_INVALID");
  return {
    model: SEEDANCE_MODEL,
    mode: "reference_to_video" as const,
    image_urls: input.imageUrls.map(url => assertPublicMediaUrl(url, "IMAGE")),
    prompt,
    duration: input.duration,
    resolution: toNanoApiResolution(input.resolution),
    aspect_ratio: input.aspectRatio,
    generate_audio: input.audio,
  };
}
