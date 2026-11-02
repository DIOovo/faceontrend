import crypto from "crypto";
import sharp from "sharp";

const DEFAULT_BASE_URL = "https://api.seeapi.com";
const DEFAULT_TIMEOUT_MS = 45_000;
const DEFAULT_POLL_DELAY_MS = 2_000;
const DEFAULT_POLL_DELAYS_MS = [2_000, 2_000, 3_000, 4_000, 8_000, 8_000, 8_000, 8_000] as const;
// Keep the established provider idempotency namespace across the brand migration.
const IDEMPOTENCY_KEY_PREFIX = "pioneertemplate-nsfw";

export type NsfwVerdict = "normal" | "nsfw";

export type ModerationUnavailableReason =
  | "NOT_CONFIGURED"
  | "TIMEOUT"
  | "RATE_LIMITED"
  | "AUTH_ERROR"
  | "API_ERROR"
  | "TASK_FAILED"
  | "INVALID_RESPONSE";

export type ModerationOutcome =
  | {
      verdict: NsfwVerdict;
      provider: "seeapi";
      status: "succeeded";
      consumedCredits?: number;
    }
  | {
      verdict: "unavailable";
      provider: "seeapi";
      status: string;
      reason: ModerationUnavailableReason;
      errorCode?: string;
      httpStatus?: number;
      taskId?: string;
    };

export interface SeeApiNsfwDependencies {
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
  pollDelaysMs?: readonly number[];
  /** 注入用于测试,覆盖 JPEG/PNG/WebP → data URL 的真实转换(默认使用原始字节 + sharp)。 */
  imageToDataUrl?: (photo: { data: Buffer; contentType: string }) => Promise<string>;
}

type InferenceProgress =
  | { kind: "pending"; id: string }
  | { kind: "succeeded"; flagged: boolean; consumedCredits: number | undefined }
  | { kind: "terminal"; status: string; errorCode: string | undefined; id: string }
  | { kind: "invalid"; status: string };

export function moderationConfigured(): boolean {
  return Boolean(process.env.SEEAPI_API_KEY?.trim());
}

/** 与服务端视频 Provider 使用同一环境变量,仅接受无凭据/无查询的 HTTPS 基址。 */
export function apiBaseUrl(): string {
  const raw = process.env.SEEAPI_API_BASE_URL?.trim() || DEFAULT_BASE_URL;
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("SEEAPI_BASE_URL_INVALID");
  }
  return url.toString().replace(/\/+$/, "");
}

export async function imageToDataUrl(photo: { data: Buffer; contentType: string }): Promise<string> {
  const contentType = photo.contentType.toLowerCase();
  if (contentType === "image/jpeg" || contentType === "image/png") {
    return toDataUrl(contentType, photo.data);
  }
  // SeeAPI image-moderation 仅接受 PNG/JPEG。WebP 仅生成服务端审核副本,
  // 原始 bytes 仍由调用方用于视频生成,不改变用户上传内容。
  if (contentType === "image/webp") {
    const jpeg = await sharp(photo.data).jpeg().toBuffer();
    return toDataUrl("image/jpeg", jpeg);
  }
  throw new Error("UNSUPPORTED_IMAGE_CONTENT_TYPE");
}

function toDataUrl(mime: string, data: Buffer): string {
  return `data:${mime};base64,${data.toString("base64")}`;
}

function unavailable(
  reason: ModerationUnavailableReason,
  status: string,
  errorCode?: string,
  extra?: { httpStatus?: number; taskId?: string }
): ModerationOutcome {
  return {
    verdict: "unavailable",
    provider: "seeapi",
    status,
    reason,
    ...(errorCode ? { errorCode } : {}),
    ...(extra?.httpStatus !== undefined ? { httpStatus: extra.httpStatus } : {}),
    ...(extra?.taskId ? { taskId: extra.taskId } : {}),
  };
}

function succeededOutcome(p: {
  flagged: boolean;
  consumedCredits: number | undefined;
}): ModerationOutcome {
  return {
    verdict: p.flagged ? "nsfw" : "normal",
    provider: "seeapi",
    status: "succeeded",
    ...(p.consumedCredits !== undefined ? { consumedCredits: p.consumedCredits } : {}),
  };
}

function classifyHttp(status: number): ModerationOutcome {
  if (status === 401 || status === 403) {
    return unavailable("AUTH_ERROR", `http_${status}`, undefined, { httpStatus: status });
  }
  if (status === 429) {
    return unavailable("RATE_LIMITED", "http_429", undefined, { httpStatus: status });
  }
  return unavailable("API_ERROR", `http_${status}`, undefined, { httpStatus: status });
}

function readFlagged(result: unknown): boolean | undefined {
  if (!result || typeof result !== "object") return undefined;
  const data = (result as Record<string, unknown>).data;
  if (!data || typeof data !== "object") return undefined;
  const flagged = (data as Record<string, unknown>).flagged;
  return typeof flagged === "boolean" ? flagged : undefined;
}

function readErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const code = (error as Record<string, unknown>).code;
  return typeof code === "string" && code.length > 0 ? code : undefined;
}

/**
 * 严格校验 inference 负载。model/endpoint/provider 必须精确匹配;
 * succeeded 只有携带合法布尔 flagged 才可判定,其余一律失败关闭。
 */
function inspectInference(payload: unknown): InferenceProgress {
  if (!payload || typeof payload !== "object") {
    return { kind: "invalid", status: "invalid_response" };
  }
  const record = payload as Record<string, unknown>;
  if (
    record.model !== "nsfw-filter-2" ||
    record.endpoint !== "image-moderation" ||
    record.provider !== "seeapi"
  ) {
    return { kind: "invalid", status: "unexpected_model_or_endpoint" };
  }
  const id = typeof record.id === "string" && record.id.length > 0 ? record.id : "";
  const status = typeof record.status === "string" ? record.status.toLowerCase() : "";
  if (!status) return { kind: "invalid", status: "missing_status" };

  if (status === "processing") {
    if (!id) return { kind: "invalid", status: "missing_id" };
    return { kind: "pending", id };
  }
  if (status === "succeeded") {
    const flagged = readFlagged(record.result);
    if (typeof flagged !== "boolean") return { kind: "invalid", status: "succeeded" };
    const consumedCredits =
      typeof record.consumed_credits === "number" ? record.consumed_credits : undefined;
    return { kind: "succeeded", flagged, consumedCredits };
  }
  if (
    status === "failed" ||
    status === "canceled" ||
    status === "refunded" ||
    status === "expired"
  ) {
    return { kind: "terminal", status, errorCode: readErrorCode(record.error), id };
  }
  return { kind: "invalid", status: status || "unknown_status" };
}

function retryAfterMs(headers: Headers): number | null {
  const value = headers.get("retry-after");
  if (!value) return null;
  const seconds = Number(value.trim());
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  return Math.round(seconds * 1_000);
}

async function readJson(response: Response): Promise<unknown | null> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function runNsfwDetection(
  photo: { data: Buffer; contentType: string },
  deps: SeeApiNsfwDependencies = {}
): Promise<ModerationOutcome> {
  const apiKey = process.env.SEEAPI_API_KEY?.trim();
  if (!apiKey) return unavailable("NOT_CONFIGURED", "not_configured");

  let baseUrl: string;
  try {
    baseUrl = apiBaseUrl();
  } catch {
    return unavailable("API_ERROR", "base_url_invalid");
  }

  let dataUrl: string;
  try {
    dataUrl = await (deps.imageToDataUrl ?? imageToDataUrl)(photo);
  } catch {
    return unavailable("API_ERROR", "image_encode_failed");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deps.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const fetchImpl = deps.fetch ?? fetch;
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const pollDelays = deps.pollDelaysMs ?? DEFAULT_POLL_DELAYS_MS;
  const idempotencyKey = `${IDEMPOTENCY_KEY_PREFIX}-${crypto.randomUUID()}`;

  try {
    let createResponse: Response;
    try {
      createResponse = await fetchImpl(`${baseUrl}/v1/inferences`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          model: "nsfw-filter-2",
          endpoint: "image-moderation",
          provider: "seeapi",
          input: {
            image_url: dataUrl,
            threshold: 0.5,
            strict_special_care: true,
          },
        }),
        signal: controller.signal,
      });
    } catch {
      return controller.signal.aborted
        ? unavailable("TIMEOUT", "timeout")
        : unavailable("API_ERROR", "network_error");
    }

    if (!createResponse.ok) return classifyHttp(createResponse.status);

    const created = inspectInference(await readJson(createResponse));
    if (created.kind === "succeeded") return succeededOutcome(created);
    if (created.kind === "terminal") {
      return unavailable("TASK_FAILED", created.status, created.errorCode, {
        taskId: created.id || undefined,
      });
    }
    if (created.kind !== "pending") return unavailable("INVALID_RESPONSE", created.status);
    const taskId = created.id;

    const maxPolls = pollDelays.length;
    let waitMs = retryAfterMs(createResponse.headers) ?? pollDelays[0] ?? DEFAULT_POLL_DELAY_MS;
    for (let pollIndex = 0; ; pollIndex++) {
      try {
        await sleep(waitMs);
      } catch {
        return unavailable("TIMEOUT", "timeout");
      }
      if (controller.signal.aborted) return unavailable("TIMEOUT", "timeout");

      let pollResponse: Response;
      try {
        pollResponse = await fetchImpl(`${baseUrl}/v1/inferences/${encodeURIComponent(taskId)}`, {
          method: "GET",
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: controller.signal,
        });
      } catch {
        return controller.signal.aborted
          ? unavailable("TIMEOUT", "timeout")
          : unavailable("API_ERROR", "network_error");
      }
      if (!pollResponse.ok) return classifyHttp(pollResponse.status);

      const progress = inspectInference(await readJson(pollResponse));
      if (progress.kind === "succeeded") return succeededOutcome(progress);
      if (progress.kind === "terminal") {
        return unavailable("TASK_FAILED", progress.status, progress.errorCode, {
          taskId: progress.id || taskId,
        });
      }
      if (progress.kind !== "pending") {
        return unavailable("INVALID_RESPONSE", progress.status, undefined, { taskId });
      }
      if (progress.id !== taskId) {
        return unavailable("INVALID_RESPONSE", "task_id_mismatch", undefined, { taskId });
      }

      if (pollIndex + 1 >= maxPolls) return unavailable("TIMEOUT", "poll_exhausted");
      waitMs = retryAfterMs(pollResponse.headers) ?? pollDelays[pollIndex + 1] ?? DEFAULT_POLL_DELAY_MS;
    }
  } finally {
    clearTimeout(timer);
  }
}
