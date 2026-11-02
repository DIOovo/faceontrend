import type { ProviderPollResult } from "./types";
import { safeProviderResultUrl } from "./resultUrl.ts";

export const GENJUTSU_MODEL = "genjutsu-1.0" as const;
export const GENJUTSU_MODE = "motion_control" as const;

export type NanoApiResolution = "480p" | "720p" | "1080p";

/**
 * Genjutsu 1.0 motion_control accepts no prompt (the reference video carries the
 * motion), so the body carries exactly these five fields; Wan-only prompt,
 * duration/aspect/audio params are rejected upstream.
 */
export type NanoApiRequestBody = {
  model: typeof GENJUTSU_MODEL;
  mode: typeof GENJUTSU_MODE;
  image_urls: string[];
  video_url: string;
  resolution: NanoApiResolution;
};

export function toNanoApiResolution(value: string): NanoApiResolution {
  const normalized = value.trim().toLowerCase();
  if (normalized !== "480p" && normalized !== "720p" && normalized !== "1080p") {
    throw new Error("NANOAPI_RESOLUTION_UNSUPPORTED");
  }
  return normalized;
}

function assertPublicMediaUrl(value: string, field: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`NANOAPI_${field}_URL_INVALID`);
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error(`NANOAPI_${field}_URL_INVALID`);
  }
  return url.toString();
}

export function buildNanoApiRequestBody(input: {
  imageUrls: readonly string[];
  videoUrl: string;
  resolution: string;
  minImages?: number;
  maxImages?: number;
}): NanoApiRequestBody {
  const maxImages = Math.min(10, input.maxImages ?? 10);
  const minImages = input.minImages ?? 1;
  if (input.imageUrls.length < minImages || input.imageUrls.length > maxImages) {
    throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  }
  if (input.imageUrls.some((url) => !url)) throw new Error("NANOAPI_IMAGE_URL_MISSING");
  return {
    model: GENJUTSU_MODEL,
    mode: GENJUTSU_MODE,
    // Order is load-bearing: image_urls[0] is Character A (left), image_urls[1] is Character B (right).
    image_urls: input.imageUrls.map((url) => assertPublicMediaUrl(url, "IMAGE")),
    video_url: assertPublicMediaUrl(input.videoUrl, "VIDEO"),
    resolution: toNanoApiResolution(input.resolution),
  };
}

type NanoApiBillingNode = {
  frozen?: unknown;
  charged?: unknown;
  refunded?: unknown;
  billed_seconds?: unknown;
};

function moneyOrUndefined(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/[$\s]/g, ""));
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function readBilling(task: NanoApiTask | null | undefined, payload: unknown): NanoApiBillingNode {
  const fromTask = task?.billing;
  if (fromTask && typeof fromTask === "object") return fromTask;
  const fromPayload = (payload as { billing?: unknown } | null)?.billing;
  return fromPayload && typeof fromPayload === "object" ? fromPayload as NanoApiBillingNode : {};
}

function billingUsage(billing: NanoApiBillingNode) {
  return {
    frozenUsd: moneyOrUndefined(billing.frozen),
    chargedUsd: moneyOrUndefined(billing.charged),
    refundedUsd: moneyOrUndefined(billing.refunded),
    billedSeconds: moneyOrUndefined(billing.billed_seconds),
  };
}

type NanoApiTask = {
  id?: unknown;
  object?: unknown;
  model?: unknown;
  status?: unknown;
  error?: { type?: unknown; message?: unknown } | null;
  outputs?: Array<{ url?: unknown; type?: unknown }> | null;
  billing?: NanoApiBillingNode | null;
};

function readTask(payload: unknown): NanoApiTask | null {
  const data = (payload as { data?: unknown })?.data;
  return data && typeof data === "object" ? data as NanoApiTask : null;
}

export function getNanoApiTaskId(payload: unknown): string {
  const task = readTask(payload);
  if (!task) throw new Error("NANOAPI_TASK_MISSING");
  if (task.model !== GENJUTSU_MODEL) throw new Error("NANOAPI_MODEL_MISMATCH");
  const id = typeof task.id === "string" ? task.id.trim() : "";
  if (!id) throw new Error("NANOAPI_TASK_ID_MISSING");
  return id;
}

export function mapNanoApiTask(payload: unknown): ProviderPollResult {
  const task = readTask(payload);
  if (!task) return { state: "failed", errorCode: "NANOAPI_TASK_MISSING" };
  const usage = { provider: "nanoapi" as const, ...billingUsage(readBilling(task, payload)) };
  const status = String(task.status ?? "").trim().toLowerCase();

  if (status === "succeeded") {
    const asset = task.outputs?.find((item) => typeof item?.url === "string");
    const resultUrl = safeProviderResultUrl(asset?.url);
    if (!resultUrl) {
      return { state: "failed", errorCode: "NANOAPI_RESULT_URL_UNAVAILABLE", usage };
    }
    return { state: "succeeded", resultUrl, usage };
  }

  if (status === "failed") {
    const type = typeof task.error?.type === "string" && task.error.type.trim()
      ? task.error.type.trim().toUpperCase()
      : "TASK_FAILED";
    return { state: "failed", errorCode: `NANOAPI_${type}`.slice(0, 200), usage };
  }

  // Only the two documented terminal states above end a task. queued, processing
  // and anything unrecognised stay pending so recovery re-polls instead of refunding.
  return { state: status === "queued" ? "queued" : "processing", usage };
}
