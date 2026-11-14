import sharp from "sharp";

export const FAL_NSFW_ENDPOINT = "https://fal.run/fal-ai/imageutils/nsfw";
export const NSFW_THRESHOLD = 0.5;
export function moderationConfigured(): boolean {
  return Boolean(process.env.FAL_KEY?.trim());
}
type FailureReason = "NOT_CONFIGURED" | "TIMEOUT" | "RATE_LIMITED" | "AUTH_ERROR" | "API_ERROR" | "INVALID_RESPONSE";
export type ModerationOutcome =
  | { verdict: "normal" | "nsfw"; provider: "fal"; status: "succeeded"; probability: number }
  | { verdict: "unavailable"; provider: "fal"; status: string; reason: FailureReason; httpStatus?: number; errorCode?: string; taskId?: string };

function unavailable(reason: FailureReason, status: string, httpStatus?: number): ModerationOutcome {
  return { verdict: "unavailable", provider: "fal", reason, status, ...(httpStatus ? { httpStatus } : {}) };
}

/** Only server code calls this module. Never expose FAL_KEY or log image payloads. */
export async function runNsfwDetection(
  photo: { data: Buffer; contentType: string },
  deps: { fetch?: typeof fetch; timeoutMs?: number } = {},
): Promise<ModerationOutcome> {
  const key = process.env.FAL_KEY?.trim();
  if (!key) return unavailable("NOT_CONFIGURED", "not_configured");
  let image: Buffer;
  let mime: string;
  try {
    mime = photo.contentType.toLowerCase();
    if (!["image/png", "image/jpeg", "image/webp"].includes(mime) || !photo.data.length) throw new Error("BAD_IMAGE");
    image = mime === "image/webp" ? await sharp(photo.data).jpeg().toBuffer() : photo.data;
    if (mime === "image/webp") mime = "image/jpeg";
  } catch { return unavailable("API_ERROR", "image_encode_failed"); }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deps.timeoutMs ?? 45_000);
  try {
    const response = await (deps.fetch ?? fetch)(FAL_NSFW_ENDPOINT, {
      method: "POST", redirect: "error", signal: controller.signal,
      headers: { Authorization: `Key ${key}`, "Content-Type": "application/json", "X-Fal-Store-IO": "0" },
      body: JSON.stringify({ image_url: `data:${mime};base64,${image.toString("base64")}` }),
    });
    if (!response.ok) {
      const reason = [401, 403].includes(response.status) ? "AUTH_ERROR" : response.status === 429 ? "RATE_LIMITED" : "API_ERROR";
      return unavailable(reason, `http_${response.status}`, response.status);
    }
    let result: unknown;
    try { result = await response.json(); }
    catch { return unavailable(controller.signal.aborted ? "TIMEOUT" : "INVALID_RESPONSE", controller.signal.aborted ? "timeout" : "invalid_json"); }
    const probability = result && typeof result === "object" && !Array.isArray(result)
      ? (result as Record<string, unknown>).nsfw_probability : undefined;
    if (typeof probability !== "number" || !Number.isFinite(probability) || probability < 0 || probability > 1) return unavailable("INVALID_RESPONSE", "invalid_probability");
    return { verdict: probability >= NSFW_THRESHOLD ? "nsfw" : "normal", provider: "fal", status: "succeeded", probability };
  } catch {
    return unavailable(controller.signal.aborted ? "TIMEOUT" : "API_ERROR", controller.signal.aborted ? "timeout" : "network_error");
  } finally { clearTimeout(timer); }
}
