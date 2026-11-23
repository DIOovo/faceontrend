import type { CreateProviderJobInput, VideoProvider } from "./types";
import { PROVIDER_CREATE_OUTCOME_UNKNOWN } from "./types";
import {
  buildNanoApiRequestBody,
  getNanoApiTaskId,
  mapNanoApiTask,
  nanoApiPromptForTemplate,
  toNanoApiResolution,
} from "./nanoapiRequest";
import { buildSeedanceRequestBody, SEEDANCE_MODEL } from "./seedanceRequest";
import { r2Configured } from "../r2";
import { BUCKETS, createDownloadRedirect, privateObjectRef } from "../storage";
import { requiresReferenceVideo, resolveReferenceVideoSource } from "../config/video";
import { fetchNanoApiWithRetry, type NanoApiRequestStage } from "./nanoapiRetry";

const DEFAULT_BASE_URL = "https://api.nanoapi.ai/v1";
const REQUEST_TIMEOUT_MS = 20_000;
const INPUT_URL_TTL_SECONDS = 24 * 60 * 60;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
type NanoApiRequestContext = {
  jobId?: string;
  providerTaskId?: string;
  templateId?: string;
  stage: NanoApiRequestStage;
};

/** Never let a signed media URL or a bearer token reach a log line or an error message. */
function safeUpstreamError(payload: unknown): { code?: string; message?: string } {
  if (!payload || typeof payload !== "object") return {};
  const record = payload as Record<string, unknown>;
  const nested = record.error && typeof record.error === "object"
    ? record.error as Record<string, unknown>
    : null;
  const code = nested?.type ?? record.code;
  const message = nested?.message ?? record.message ?? record.detail;
  const clean = (value: unknown) => typeof value === "string"
    ? value
      .replace(/https?:\/\/\S+/gi, "<url>")
      .replace(/(?:Bearer\s+)?[\w.-]{20,}/gi, "<token>")
      .slice(0, 200)
    : undefined;
  return { code: clean(code), message: clean(message) };
}

function apiBaseUrl() {
  const url = new URL(process.env.NANOAPI_API_BASE_URL?.trim() || DEFAULT_BASE_URL);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("NANOAPI_BASE_URL_INVALID");
  }
  return url.toString().replace(/\/$/, "");
}

async function signedInputUrl(ref: string): Promise<string> {
  const url = await createDownloadRedirect(ref, INPUT_URL_TTL_SECONDS);
  if (!url) throw new Error("SIGN_INPUT_URL_FAILED");
  return url;
}

export async function nanoApiRequest(path: string, init: RequestInit, context: NanoApiRequestContext) {
  const apiKey = process.env.NANOAPI_API_KEY?.trim();
  if (!apiKey) throw new Error("NANOAPI_API_KEY_MISSING");
  let response: Response;
  try {
    response = await fetchNanoApiWithRetry(
      () => fetch(`${apiBaseUrl()}${path}`, {
        ...init,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          ...init.headers,
        },
      }),
      context.stage,
      wait,
    );
  } catch (error) {
    if (context.stage === "create") {
      throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN, { cause: error });
    }
    throw error;
  }

  const payload = await response.json().catch(() => ({}));
  if (response.ok) return payload;

  const error = new Error(`NANOAPI_HTTP_${response.status}`);

  const upstream = safeUpstreamError(payload);
  console.error(JSON.stringify({
    event: "nanoapi_request_failed",
    ...(context.jobId ? { jobId: context.jobId } : {}),
    ...(context.providerTaskId ? { providerTaskId: context.providerTaskId } : {}),
    provider: "nanoapi",
    templateId: context.templateId,
    stage: context.stage,
    httpStatus: response.status,
    upstreamCode: upstream.code,
    message: upstream.message,
  }));

  // A 4xx rejection (400/401/402/403/429) means nothing was accepted, so the
  // caller may refund. A 5xx may already have frozen billing upstream, so its
  // outcome stays uncertain: no later resubmit and no automatic refund.
  if (context.stage === "create" && response.status >= 500) {
    throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN, { cause: error });
  }
  throw error;
}

export const nanoApiVideoProvider: VideoProvider = {
  name: "nanoapi",
  mock: false,

  validateInput(input) {
    if (input.template.nanoApiModel === SEEDANCE_MODEL) {
      buildSeedanceRequestBody({
        imageUrls: Array.from({ length: input.photoCount }, (_, index) => `https://input.invalid/image-${index + 1}.png`),
        fixedImageUrls: input.template.nanoApiFixedReferenceImages?.map((_, index) => `https://input.invalid/fixed-${index + 1}.png`),
        videoUrl: input.template.wan3ReferenceByDuration?.[input.durationSeconds] ? "https://input.invalid/reference.mp4" : undefined,
        minImages: input.template.minPhotos, maxImages: input.template.maxPhotos,
        prompt: nanoApiPromptForTemplate(input.template, input.photoSlots ?? Array.from({ length: input.photoCount }, (_, index) => index + 1)) ?? "", duration: input.durationSeconds,
        resolution: input.resolution, aspectRatio: input.aspectRatio, audio: input.template.audio,
      });
      return;
    }
    const referencePath = input.template.wan3ReferenceByDuration?.[input.durationSeconds];
    if (!referencePath) throw new Error("NANOAPI_REFERENCE_MISSING");
    buildNanoApiRequestBody({
      imageUrls: Array.from({ length: input.photoCount }, (_, index) => `https://input.invalid/image-${index + 1}.png`),
      fixedImageUrls: input.template.nanoApiFixedReferenceImages?.map((_, index) => `https://input.invalid/fixed-${index + 1}.png`),
      videoUrl: "https://input.invalid/reference.mp4",
      resolution: input.resolution,
      prompt: nanoApiPromptForTemplate(
        input.template,
        input.photoSlots ?? Array.from({ length: input.photoCount }, (_, index) => index + 1),
      ),
      minImages: input.template.minPhotos ?? 1,
      maxImages: input.template.maxPhotos ?? 1,
    });
  },

  async createJob(input: CreateProviderJobInput) {
    if (!r2Configured) throw new Error("REAL_PROVIDER_REQUIRES_R2_PRIVATE_STORAGE");
    const duration = input.durationSeconds;
    if (!Number.isInteger(duration) || !duration) throw new Error("NANOAPI_DURATION_INVALID");
    const resolution = toNanoApiResolution(input.resolution ?? "");
    const photoRefs = [input.photoStorageRef, ...(input.additionalPhotoStorageRefs ?? [])];
    if (photoRefs.some((ref) => !ref)) throw new Error("IMAGE_STORAGE_REF_INVALID");
    const minPhotos = input.template.minPhotos ?? 1;
    const maxPhotos = input.template.maxPhotos ?? 1;
    if (photoRefs.length < minPhotos || photoRefs.length > maxPhotos) {
      throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
    }

    const referencePath = input.template.wan3ReferenceByDuration?.[duration];
    const reference = referencePath
      ? resolveReferenceVideoSource(referencePath, input.template.wan3TrustedReferenceUrlPrefixes ?? [])
      : null;
    if (requiresReferenceVideo(input.template.generationMode) && !reference) {
      throw new Error("NANOAPI_REFERENCE_MISSING");
    }
    if (!reference && input.template.nanoApiModel !== SEEDANCE_MODEL) throw new Error("NANOAPI_REFERENCE_MISSING");

    // Genjutsu has no output-duration field, so the result length follows the
    // registered reference clip (API motion_control sources can be up to 30s;
    // its minimum billed length is 4s, including shorter source clips);
    // FaceOnTrend bills its own duration-based credit tier regardless.
    const [imageUrls, fixedImageUrls, videoUrl] = await Promise.all([
      Promise.all(photoRefs.map((ref) => signedInputUrl(ref!))),
      Promise.all((input.template.nanoApiFixedReferenceImages ?? []).map(
        (path) => signedInputUrl(privateObjectRef(BUCKETS.templates, path)),
      )),
      !reference ? Promise.resolve(undefined) : reference.type === "https"
        ? Promise.resolve(reference.url)
        : signedInputUrl(privateObjectRef(BUCKETS.templates, reference.path)),
    ]);

    const body = input.template.nanoApiModel === SEEDANCE_MODEL ? buildSeedanceRequestBody({
      imageUrls, fixedImageUrls, videoUrl, minImages: minPhotos, maxImages: maxPhotos,
      prompt: nanoApiPromptForTemplate(input.template, input.photoSlots ?? Array.from({ length: photoRefs.length }, (_, index) => index + 1)) ?? "", duration,
      resolution, aspectRatio: input.aspectRatio ?? "9:16", audio: input.template.audio,
    }) : buildNanoApiRequestBody({
      imageUrls,
      fixedImageUrls,
      videoUrl: videoUrl!,
      resolution,
      prompt: nanoApiPromptForTemplate(
        input.template,
        input.photoSlots ?? Array.from({ length: photoRefs.length }, (_, index) => index + 1),
      ),
      minImages: minPhotos,
      maxImages: maxPhotos,
    });
    const payload = await nanoApiRequest("/tasks", {
      method: "POST",
      // Retained so provider retries match tasks created before the brand migration.
      headers: { "Idempotency-Key": `pioneertemplate:${input.providerIdempotencyKey}` },
      body: JSON.stringify(body),
    }, {
      jobId: input.providerIdempotencyKey,
      templateId: input.template.id,
      stage: "create",
    });

    let providerTaskId: string;
    try {
      providerTaskId = getNanoApiTaskId(payload, body.model);
    } catch (error) {
      // A 2xx create response means a billed task may exist even if its payload
      // is malformed. Treat the outcome as unknown rather than refundable.
      throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN, { cause: error });
    }
    return {
      providerTaskId,
      runMode: `nanoapi:${body.model}:${body.mode}:${body.resolution}`,
    };
  },

  async pollTask(providerTaskId: string) {
    const payload = await nanoApiRequest(`/tasks/${encodeURIComponent(providerTaskId)}`, {
      method: "GET",
    }, {
      providerTaskId,
      stage: "poll",
    });
    return mapNanoApiTask(payload);
  },
};
