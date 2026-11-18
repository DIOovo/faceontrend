import { assertVideoEncoderAvailable } from "../video/reframe";
import { providerAspectRatio } from "../config/aspectRatios.ts";
import { aspectDimensions } from "../config/aspectRatios.ts";
import type { AspectRatio } from "../config/aspectRatios.ts";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { requiresReferenceVideo, resolveReferenceVideoSource } from "../config/video";
import { R2_PRIVATE_BUCKET, r2Client } from "../r2";
import { BUCKETS, requireTemplateReferenceImages, scopedStoragePath } from "../storage";
import { requireOneTimeTemplate } from "./validation";
import { getProvider, VideoProviderConfigurationError } from "../providers";
import { moderationConfigured } from "../moderation/falNsfw";

export async function requirePurchasableTemplate(templateId: string, duration: number, resolution: string, aspectRatio: string) {
  const template = requireOneTimeTemplate(templateId, duration, resolution, aspectRatio);
  if (!moderationConfigured()) throw new Error("GENERATION_TEMPORARILY_UNAVAILABLE");
  if (template.nanoApiModel !== "seedance-2.5" && aspectRatio !== template.aspectRatios[0]) {
    try { await assertVideoEncoderAvailable(); } catch { throw new Error("GENERATION_TEMPORARILY_UNAVAILABLE"); }
  }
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
        nanoApiFixedReferenceImages: template.nanoApiFixedReferenceImages,
        wan3ReferenceByDuration: template.referenceByDuration,
        wan3TrustedReferenceUrlPrefixes: template.trustedReferenceUrlPrefixes,
        generationMode: template.generationMode,
        minPhotos: template.minPhotos,
        maxPhotos: template.maxPhotos,
        durationSeconds: duration,
        ...aspectDimensions(template.aspectRatios[0]),
      },
      durationSeconds: duration,
      resolution,
      aspectRatio: providerAspectRatio({ nanoApiModel: template.nanoApiModel, ...aspectDimensions(template.aspectRatios[0]) }, aspectRatio as AspectRatio),
      photoCount: template.minPhotos ?? 1,
    });
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "PROVIDER_SPEC_NOT_SUPPORTED");
  }
  await requireTemplateReferenceImages(template.nanoApiFixedReferenceImages);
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
