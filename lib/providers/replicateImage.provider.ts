import sharp from "sharp";
import { sniffImageContentType } from "../moderation/adminTest.ts";
import { nanoBanana, type NanoBananaAspectRatio, type NanoBananaResolution } from "../config/nanoBanana.ts";
import { PROVIDER_CREATE_OUTCOME_UNKNOWN, type ProviderPollResult } from "./types.ts";

const base = "https://api.replicate.com/v1";

export function replicateImageConfigured(): boolean {
  return Boolean(process.env.REPLICATE_API_TOKEN?.trim());
}

function headers() {
  const token = process.env.REPLICATE_API_TOKEN?.trim();
  if (!token) throw new Error("REPLICATE_NOT_CONFIGURED");
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

function isPredictionId(id: unknown): id is string {
  return typeof id === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(id);
}

export async function createNanoBananaJob(spec: {
  prompt: string;
  resolution: NanoBananaResolution;
  aspectRatio: NanoBananaAspectRatio;
  photoUrl?: string;
}): Promise<string> {
  const requestHeaders = headers();
  let response: Response;
  try {
    response = await fetch(`${base}/models/${nanoBanana.model}/predictions`, {
      method: "POST",
      headers: requestHeaders,
      redirect: "error",
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({ input: {
        prompt: spec.prompt,
        ...(spec.photoUrl && { image_input: [spec.photoUrl] }),
        resolution: spec.resolution,
        aspect_ratio: spec.aspectRatio,
        output_format: "png",
      } }),
    });
  } catch {
    throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN);
  }
  if (!response.ok) {
    if (response.status >= 500 || response.status === 408) throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN);
    throw new Error("REPLICATE_CREATE_REJECTED");
  }
  const result = await response.json().catch(() => null);
  if (!isPredictionId(result?.id)) throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN);
  return result.id;
}

export function isReplicateImageResultUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (url.hostname === "replicate.delivery" || url.hostname.endsWith(".replicate.delivery"));
  } catch {
    return false;
  }
}

export async function pollNanoBananaJob(id: string): Promise<ProviderPollResult> {
  if (!isPredictionId(id)) throw new Error("REPLICATE_PREDICTION_ID_INVALID");
  const response = await fetch(`${base}/predictions/${id}`, {
    headers: headers(),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("REPLICATE_POLL_FAILED");
  const prediction = await response.json();
  switch (prediction?.status) {
    case "starting": return { state: "queued" };
    case "processing": return { state: "processing" };
    case "failed":
    case "canceled": return { state: "failed", errorCode: "REPLICATE_GENERATION_FAILED" };
    case "succeeded": {
      const output = prediction.output;
      const url = Array.isArray(output) && output.length === 1 ? output[0] : output;
      if (typeof url !== "string" || !isReplicateImageResultUrl(url)) throw new Error("REPLICATE_OUTPUT_INVALID");
      return { state: "succeeded", resultUrl: url };
    }
    default: throw new Error("REPLICATE_STATUS_UNKNOWN");
  }
}


export async function replicateImageToPng(image: Buffer): Promise<Buffer> {
  const contentType = sniffImageContentType(image);
  if (contentType === "image/png") return image;
  if (contentType !== "image/jpeg" && contentType !== "image/webp") {
    throw new Error("REPLICATE_IMAGE_TYPE_INVALID");
  }
  // The CDN may declare PNG even when Replicate returns a JPEG. Use the bytes.
  return sharp(image, { limitInputPixels: 32_000_000 }).rotate().png().toBuffer();
}
