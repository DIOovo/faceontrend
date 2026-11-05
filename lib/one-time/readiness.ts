import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { requiresReferenceVideo, resolveReferenceVideoSource } from "../config/video";
import { R2_PRIVATE_BUCKET, r2Client } from "../r2";
import { BUCKETS, scopedStoragePath } from "../storage";
import { requireOneTimeTemplate } from "./validation";
import { getProvider, VideoProviderConfigurationError } from "../providers";
import { moderationConfigured } from "../moderation/seeapiNsfw";

export async function requirePurchasableTemplate(templateId: string, duration: number, resolution: string, aspectRatio: string) {
  const template = requireOneTimeTemplate(templateId, duration, resolution, aspectRatio);
  if (!moderationConfigured()) throw new Error("GENERATION_TEMPORARILY_UNAVAILABLE");
  let provider;
  try { provider = await getProvider(template.provider); }
  catch (error) {
    if (error instanceof VideoProviderConfigurationError) throw new Error("VIDEO_PROVIDER_NOT_CONFIGURED");
    throw error;
  }
  if (provider.mock) throw new Error("VIDEO_PROVIDER_NOT_CONFIGURED");
  try {
    provider.validateInput?.({
      template: {
        id: template.id,
        model: template.model,
        audio: template.audio,
        promptExtend: template.promptExtend,
        wan3Prompt: template.prompt,
        nanoApiModel: template.nanoApiModel,
        wan3ReferenceByDuration: template.referenceByDuration,
        wan3TrustedReferenceUrlPrefixes: template.trustedReferenceUrlPrefixes,
        generationMode: template.generationMode,
        minPhotos: template.minPhotos,
        maxPhotos: template.maxPhotos,
        durationSeconds: duration,
        width: aspectRatio === "9:16" ? 720 : 1280,
        height: aspectRatio === "9:16" ? 1280 : 720,
      },
      durationSeconds: duration,
      resolution,
      aspectRatio: aspectRatio as "9:16" | "16:9",
      photoCount: template.minPhotos ?? 1,
    });
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "PROVIDER_SPEC_NOT_SUPPORTED");
  }
  if (requiresReferenceVideo(template.generationMode)) {
    const reference = resolveReferenceVideoSource(template.referenceByDuration[duration]!, template.trustedReferenceUrlPrefixes ?? []);
    try {
      if (reference.type === "https") {
        const response = await fetch(reference.url, { method: "HEAD", redirect: "error", signal: AbortSignal.timeout(8000), cache: "no-store" });
        if (!response.ok) throw new Error("REFERENCE_UNAVAILABLE");
      } else {
        await r2Client().send(new HeadObjectCommand({ Bucket: R2_PRIVATE_BUCKET, Key: scopedStoragePath(BUCKETS.templates, reference.path) }), { abortSignal: AbortSignal.timeout(8000) });
      }
    } catch { throw new Error("REFERENCE_UNAVAILABLE"); }
  }
  return template;
}
