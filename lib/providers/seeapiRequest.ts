import type { AspectRatio } from "../config/aspectRatios.ts";
import type { CreateProviderJobInput, ProviderPollResult } from "./types";
import { safeProviderResultUrl } from "./resultUrl.ts";

type SeeApiTemplate = Pick<
  CreateProviderJobInput["template"],
  "audio" | "generationMode" | "wan3Prompt" | "minPhotos" | "maxPhotos"
>;

export const SEEAPI_VIDEO_MODEL = "wan-3-0" as const;
export type SeeApiEndpoint = "reference-to-video" | "image-to-video";

export type SeeApiRequestBody = {
  model: typeof SEEAPI_VIDEO_MODEL;
  endpoint: SeeApiEndpoint;
  provider: "seeapi";
  input: Record<string, unknown>;
};

export function toSeeApiPrompt(prompt: string): string {
  return prompt
    .replace(/\bImages\s+(\d+)\s+through\s+(\d+)\b/gi, "@image$1 through @image$2")
    .replace(/\bVideos\s+(\d+)\s+through\s+(\d+)\b/gi, "@video$1 through @video$2")
    .replace(/\bImages?\s+(\d+)\b/gi, "@image$1")
    .replace(/\bVideos?\s+(\d+)\b/gi, "@video$1");
}

export function buildSeeApiRequestBody(input: {
  template: SeeApiTemplate;
  imageUrls: readonly string[];
  videoUrl?: string;
  duration: number;
  resolution: string;
  aspectRatio: AspectRatio;
}): SeeApiRequestBody {
  if (!Number.isInteger(input.duration) || input.duration < 2 || input.duration > 30) {
    throw new Error("SEEAPI_DURATION_UNSUPPORTED");
  }
  const resolution = input.resolution.toLowerCase();
  if (resolution !== "480p" && resolution !== "720p") {
    throw new Error("SEEAPI_RESOLUTION_UNSUPPORTED");
  }
  if (input.aspectRatio !== "9:16" && input.aspectRatio !== "16:9") {
    throw new Error("SEEAPI_ASPECT_RATIO_UNSUPPORTED");
  }
  if (
    input.imageUrls.length < (input.template.minPhotos ?? 1) ||
    input.imageUrls.length > Math.min(10, input.template.maxPhotos ?? 1)
  ) {
    throw new Error("SEEAPI_PHOTO_COUNT_UNSUPPORTED");
  }
  const prompt = input.template.wan3Prompt?.trim();
  if (!prompt) throw new Error("SEEAPI_PROMPT_MISSING");

  const common = {
    prompt: toSeeApiPrompt(prompt),
    resolution,
    aspect_ratio: input.aspectRatio,
    duration_seconds: input.duration,
    generate_audio: input.template.audio,
  };

  if (input.template.generationMode === "image-scene") {
    if (input.imageUrls.length !== 1 || input.videoUrl) {
      throw new Error("SEEAPI_IMAGE_TO_VIDEO_INPUT_UNSUPPORTED");
    }
    return {
      model: SEEAPI_VIDEO_MODEL,
      endpoint: "image-to-video",
      provider: "seeapi",
      input: { first_frame_image: input.imageUrls[0], ...common },
    };
  }

  if (input.template.generationMode === "reference-images") {
    if (input.videoUrl) throw new Error("SEEAPI_REFERENCE_IMAGES_INPUT_UNSUPPORTED");
    return {
      model: SEEAPI_VIDEO_MODEL,
      endpoint: "reference-to-video",
      provider: "seeapi",
      input: {
        reference_images: [...input.imageUrls],
        ...common,
      },
    };
  }

  // Registered reference clips are separately checked to remain at or below 15s.
  // With an output of at most 15s, SeeAPI's input+output total remains at most 30s.
  if (!input.videoUrl || input.duration > 15) {
    throw new Error("SEEAPI_REFERENCE_DURATION_UNSUPPORTED");
  }
  return {
    model: SEEAPI_VIDEO_MODEL,
    endpoint: "reference-to-video",
    provider: "seeapi",
    input: {
      reference_images: [...input.imageUrls],
      reference_video_urls: [input.videoUrl],
      ...common,
    },
  };
}

type SeeApiGeneration = {
  id?: unknown;
  model?: unknown;
  endpoint?: unknown;
  provider?: unknown;
  status?: unknown;
  consumed_credits?: unknown;
  refunded_credits?: unknown;
  result?: { assets?: Array<{ type?: unknown; url?: unknown; mime_type?: unknown }> };
};

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function getSeeApiGenerationId(payload: unknown, expectedEndpoint: SeeApiEndpoint): string {
  const generation = (payload as { generation?: SeeApiGeneration })?.generation;
  if (generation?.model !== SEEAPI_VIDEO_MODEL) throw new Error("SEEAPI_MODEL_MISMATCH");
  if (generation.endpoint !== expectedEndpoint) throw new Error("SEEAPI_ENDPOINT_MISMATCH");
  if (generation.provider !== "seeapi") throw new Error("SEEAPI_PROVIDER_MISMATCH");
  const id = generation.id;
  if (typeof id !== "string" || !id.trim()) throw new Error("SEEAPI_TASK_ID_MISSING");
  return id;
}

export function mapSeeApiTask(payload: unknown): ProviderPollResult {
  const generation = (payload as { generation?: SeeApiGeneration })?.generation;
  if (!generation) return { state: "failed", errorCode: "SEEAPI_GENERATION_MISSING" };
  const status = String(generation.status ?? "").toLowerCase();
  const usage = {
    provider: "seeapi" as const,
    consumedProviderCredits: numberOrUndefined(generation.consumed_credits),
    refundedProviderCredits: numberOrUndefined(generation.refunded_credits),
  };
  if (status === "processing") return { state: "processing", usage };
  if (status === "succeeded") {
    const asset = generation.result?.assets?.find((item) =>
      item?.type === "video" || (typeof item?.mime_type === "string" && item.mime_type.startsWith("video/"))
    );
    const resultUrl = safeProviderResultUrl(asset?.url);
    if (!resultUrl) {
      return { state: "failed", errorCode: "SEEAPI_RESULT_VIDEO_MISSING", usage };
    }
    return { state: "succeeded", resultUrl, usage };
  }
  if (["failed", "canceled", "refunded", "expired"].includes(status)) {
    return { state: "failed", errorCode: `SEEAPI_${status.toUpperCase()}`, usage };
  }
  return { state: "processing", usage };
}
