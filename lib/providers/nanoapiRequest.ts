import type { ProviderPollResult } from "./types";
import { safeProviderResultUrl } from "./resultUrl.ts";

export const GENJUTSU_MODEL = "genjutsu-1.0" as const;
export const GENJUTSU_MODE = "motion_control" as const;

export type NanoApiResolution = "480p" | "720p" | "1080p";

export function nanoApiPromptForTemplate(
  template: { id: string; wan3Prompt?: string; nanoApiModel?: "seedance-2.5" },
  photoSlots: readonly number[],
): string | undefined {
  if (template.nanoApiModel === "seedance-2.5") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "chipmunks-dance-ai") {
    if (photoSlots.length < 3 || photoSlots.length > 4 || photoSlots.some((slot, index) => slot !== index + 1)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    return `${template.wan3Prompt?.trim() ?? ""} ${photoSlots.includes(4)
      ? "Use @Image4 only as the background and environment for the new video. Adapt the lighting and ground contact naturally to this setting. It is a scene image, not an additional dancer."
      : "Follow the reference video's background and environment."}`.trim();
  }
  if (template.id === "end-of-watch-ai" || template.id === "flamingo-float-ai" || template.id === "58th-floor-ai" || template.id === "hop-hop-hop-ai" || template.id === "first-time-at-a-fancy-restaurant-ai" || template.id === "money-flex-ai") {
    return template.wan3Prompt?.trim() || undefined;
  }
  if (template.id === "jisoo-addicted-dance-ai") {
    return photoSlots.map((slot, index) => {
      if (slot === 1) {
        return `The subject in @Image${index + 1} is Dancer 1, the black-haired female character in @Video1.`;
      }
      if (slot === 2) {
        return `The subject in @Image${index + 1} is Dancer 2, the blonde-haired female character in @Video1.`;
      }
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }).join(" ");
  }
  if (template.id === "first-time-in-a-fancy-cafe-ai" && photoSlots.length >= 2) {
    return template.wan3Prompt?.trim() || undefined;
  }
  return undefined;
}

/** Genjutsu 1.0 motion_control request. Prompt is optional and capped at 5000 characters. */
export type NanoApiRequestBody = {
  model: typeof GENJUTSU_MODEL;
  mode: typeof GENJUTSU_MODE;
  image_urls: string[];
  video_url: string;
  resolution: NanoApiResolution;
  prompt?: string;
};

export function toNanoApiResolution(value: string): NanoApiResolution {
  const normalized = value.trim().toLowerCase();
  if (normalized !== "480p" && normalized !== "720p" && normalized !== "1080p") {
    throw new Error("NANOAPI_RESOLUTION_UNSUPPORTED");
  }
  return normalized;
}

export function assertPublicMediaUrl(value: string, field: string): string {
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
  prompt?: string;
  minImages?: number;
  maxImages?: number;
}): NanoApiRequestBody {
  const maxImages = Math.min(10, input.maxImages ?? 10);
  const minImages = input.minImages ?? 1;
  if (input.imageUrls.length < minImages || input.imageUrls.length > maxImages) {
    throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  }
  if (input.imageUrls.some((url) => !url)) throw new Error("NANOAPI_IMAGE_URL_MISSING");
  const prompt = input.prompt?.trim();
  if (prompt && prompt.length > 5000) throw new Error("NANOAPI_PROMPT_TOO_LONG");
  return {
    model: GENJUTSU_MODEL,
    mode: GENJUTSU_MODE,
    // Order is load-bearing: image_urls[0] is Character A (left), image_urls[1] is Character B (right).
    image_urls: input.imageUrls.map((url) => assertPublicMediaUrl(url, "IMAGE")),
    video_url: assertPublicMediaUrl(input.videoUrl, "VIDEO"),
    resolution: toNanoApiResolution(input.resolution),
    ...(prompt ? { prompt } : {}),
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

export function getNanoApiTaskId(payload: unknown, expectedModel: string = GENJUTSU_MODEL): string {
  const task = readTask(payload);
  if (!task) throw new Error("NANOAPI_TASK_MISSING");
  if (task.model !== expectedModel) throw new Error("NANOAPI_MODEL_MISMATCH");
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
