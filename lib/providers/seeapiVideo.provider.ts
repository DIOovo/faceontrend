import type { CreateProviderJobInput, VideoProvider } from "./types";
import { buildSeeApiRequestBody, getSeeApiGenerationId, mapSeeApiTask } from "./seeapiRequest";
import { r2Configured } from "../r2";
import { BUCKETS, createDownloadRedirect, privateObjectRef } from "../storage";
import { requiresReferenceVideo, resolveReferenceVideoSource } from "../config/video";

const DEFAULT_BASE_URL = "https://api.seeapi.com";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type SeeApiRequestContext = {
  jobId?: string;
  providerTaskId?: string;
  templateId?: string;
  stage: "create" | "poll";
};

function safeUpstreamError(payload: unknown): { code?: string; message?: string } {
  if (!payload || typeof payload !== "object") return {};
  const record = payload as Record<string, unknown>;
  const nested = record.error && typeof record.error === "object"
    ? record.error as Record<string, unknown>
    : null;
  const code = nested?.code ?? record.code;
  const message = nested?.message ?? record.message ?? record.detail;
  const clean = (value: unknown) => typeof value === "string"
    ? value
      .replace(/https?:\/\/\S+/gi, "<url>")
      .replace(/(?:Bearer\s+)?eyJ[\w.-]+/gi, "<token>")
      .slice(0, 200)
    : undefined;
  return { code: clean(code), message: clean(message) };
}

function apiBaseUrl() {
  const url = new URL(process.env.SEEAPI_API_BASE_URL?.trim() || DEFAULT_BASE_URL);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("SEEAPI_BASE_URL_INVALID");
  }
  return url.toString().replace(/\/$/, "");
}

async function signedInputUrl(ref: string): Promise<string> {
  const url = await createDownloadRedirect(ref, 7200);
  if (!url) throw new Error("SIGN_INPUT_URL_FAILED");
  return url;
}

async function seeApiRequest(
  path: string,
  init: RequestInit,
  context: SeeApiRequestContext,
  retryCreate = false,
) {
  const apiKey = process.env.SEEAPI_API_KEY?.trim();
  if (!apiKey) throw new Error("SEEAPI_API_KEY_MISSING");
  let lastError: unknown;
  const attempts = retryCreate ? 2 : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(`${apiBaseUrl()}${path}`, {
        ...init,
        signal: AbortSignal.timeout(20_000),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          ...init.headers,
        },
      });
    } catch (error) {
      lastError = error;
      if (attempt + 1 < attempts) continue;
      console.error(JSON.stringify({
        event: "seeapi_request_failed",
        ...(context.jobId ? { jobId: context.jobId } : {}),
        ...(context.providerTaskId ? { providerTaskId: context.providerTaskId } : {}),
        provider: "seeapi",
        templateId: context.templateId,
        stage: context.stage,
        httpStatus: null,
        upstreamCode: "NETWORK_ERROR",
        message: error instanceof Error ? error.message.slice(0, 200) : "SeeAPI network error",
      }));
      if (context.stage === "create") {
        throw new Error("SEEAPI_CREATE_OUTCOME_UNKNOWN", { cause: error });
      }
      throw error;
    }
    const payload = await response.json().catch(() => ({}));
    if (response.ok) {
      if (context.stage === "create") {
        console.info(JSON.stringify({
          event: "seeapi_create_accepted",
          jobId: context.jobId,
          provider: "seeapi",
          templateId: context.templateId,
          stage: context.stage,
          httpStatus: response.status,
          idempotentReplay: response.headers.get("x-idempotent-replay") === "true",
        }));
      }
      return payload;
    }
    const error = new Error(`SEEAPI_HTTP_${response.status}`);
    if (attempt + 1 < attempts && (response.status === 429 || response.status === 503)) {
      lastError = error;
      const retryAfter = Number(response.headers.get("retry-after"));
      await wait(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(2_000, retryAfter * 1000) : 250);
      continue;
    }
    const upstream = safeUpstreamError(payload);
    console.error(JSON.stringify({
      event: "seeapi_request_failed",
      ...(context.jobId ? { jobId: context.jobId } : {}),
      ...(context.providerTaskId ? { providerTaskId: context.providerTaskId } : {}),
      provider: "seeapi",
      templateId: context.templateId,
      stage: context.stage,
      httpStatus: response.status,
      upstreamCode: upstream.code,
      message: upstream.message,
    }));
    throw error;
  }
  throw lastError;
}

export const seeApiVideoProvider: VideoProvider = {
  name: "seeapi",
  mock: false,

  validateInput(input) {
    const referencePath = input.template.wan3ReferenceByDuration?.[input.durationSeconds];
    buildSeeApiRequestBody({
      template: input.template,
      imageUrls: Array.from({ length: input.photoCount }, (_, index) => `https://input.invalid/image-${index + 1}.png`),
      videoUrl: !requiresReferenceVideo(input.template.generationMode) || !referencePath
        ? undefined
        : "https://input.invalid/reference.mp4",
      duration: input.durationSeconds,
      resolution: input.resolution,
      aspectRatio: input.aspectRatio,
    });
  },

  async createJob(input: CreateProviderJobInput) {
    if (!r2Configured) throw new Error("REAL_PROVIDER_REQUIRES_R2_PRIVATE_STORAGE");
    const duration = input.durationSeconds;
    if (!Number.isInteger(duration) || !duration) throw new Error("SEEAPI_DURATION_UNSUPPORTED");
    const resolution = input.resolution;
    if (resolution !== "480P" && resolution !== "720P") throw new Error("SEEAPI_RESOLUTION_UNSUPPORTED");
    if (!input.aspectRatio) throw new Error("SEEAPI_ASPECT_RATIO_UNSUPPORTED");
    const photoRefs = [input.photoStorageRef, ...(input.additionalPhotoStorageRefs ?? [])];
    if (photoRefs.some((ref) => !ref)) throw new Error("IMAGE_STORAGE_REF_INVALID");

    const referencePath = input.template.wan3ReferenceByDuration?.[duration];
    const reference = referencePath
      ? resolveReferenceVideoSource(referencePath, input.template.wan3TrustedReferenceUrlPrefixes ?? [])
      : null;
    if (requiresReferenceVideo(input.template.generationMode) && !reference) {
      throw new Error("SEEAPI_REFERENCE_MISSING");
    }

    const [imageUrls, videoUrl] = await Promise.all([
      Promise.all(photoRefs.map((ref) => signedInputUrl(ref!))),
      !reference ? Promise.resolve(undefined) : reference.type === "https"
        ? Promise.resolve(reference.url)
        : signedInputUrl(privateObjectRef(BUCKETS.templates, reference.path)),
    ]);
    const body = buildSeeApiRequestBody({
      template: input.template,
      imageUrls,
      videoUrl,
      duration,
      resolution,
      aspectRatio: input.aspectRatio,
    });
    const serializedBody = JSON.stringify(body);
    const payload = await seeApiRequest("/v1/generations", {
      method: "POST",
      // Retained so provider retries match tasks created before the brand migration.
      headers: { "Idempotency-Key": `pioneertemplate:${input.providerIdempotencyKey}` },
      body: serializedBody,
    }, {
      jobId: input.providerIdempotencyKey,
      templateId: input.template.id,
      stage: "create",
    }, true);
    let providerTaskId: string;
    try {
      providerTaskId = getSeeApiGenerationId(payload, body.endpoint);
    } catch (error) {
      // A 2xx create response means a paid task may exist even if its payload
      // is malformed. Treat the outcome as unknown rather than refundable.
      throw new Error("SEEAPI_CREATE_OUTCOME_UNKNOWN", { cause: error });
    }
    return {
      providerTaskId,
      runMode: `seeapi:wan-3-0:${body.endpoint}:${resolution}:${duration}s`,
    };
  },

  async pollTask(providerTaskId: string) {
    const payload = await seeApiRequest(`/v1/generations/${encodeURIComponent(providerTaskId)}`, {
      method: "GET",
    }, {
      providerTaskId,
      stage: "poll",
    });
    return mapSeeApiTask(payload);
  },
};
