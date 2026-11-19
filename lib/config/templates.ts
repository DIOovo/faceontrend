import { OUTPUT_ASPECT_RATIOS } from "./aspectRatios.ts";
import type { AspectRatio } from "./aspectRatios.ts";
import {
  getActiveTemplate as getConfiguredActiveTemplate,
  getTemplate as getConfiguredTemplate,
  videoConfig,
  type VideoTemplate as ConfiguredVideoTemplate,
  type GenerationMode,
} from "./video.ts";

export interface VideoTemplate {
  id: string;
  titleEn: string;
  titleEs: string;
  durationSeconds: number;
  supportedDurationSeconds: readonly number[];
  supportedAspectRatios: readonly AspectRatio[];
  supportedResolutions: readonly string[];
  generationMode: GenerationMode;
  minPhotos: number;
  maxPhotos: number;
  width: number;
  height: number;
  model: "wan3.0-video";
  audio: boolean;
  promptExtend: false;
  wan3Prompt: string;
  wan3ReferenceByDuration: Partial<Record<number, string>>;
  wan3TrustedReferenceUrlPrefixes: readonly string[];
  providerOverride?: "nanoapi";
  nanoApiModel?: "seedance-2.5";
  generationPaused?: boolean;
  nanoApiFixedReferenceImages?: readonly string[];
}

function materialize(template: ConfiguredVideoTemplate | undefined): VideoTemplate | undefined {
  if (!template) return undefined;
  const portrait = template.aspectRatios[0] === "9:16";
  return {
    id: template.id,
    titleEn: template.title.en,
    titleEs: template.title.es,
    durationSeconds: Math.max(...template.durationSeconds),
    supportedDurationSeconds: template.durationSeconds,
    supportedResolutions: template.resolutions,
    supportedAspectRatios: OUTPUT_ASPECT_RATIOS,
    generationMode: template.generationMode ?? "reference-edit",
    generationPaused: template.generationPaused,
    minPhotos: template.minPhotos ?? 1,
    maxPhotos: template.maxPhotos ?? 1,
    width: portrait ? 720 : 1280,
    height: portrait ? 1280 : 720,
    model: template.model,
    audio: template.audio,
    promptExtend: template.promptExtend,
    wan3Prompt: template.prompt,
    wan3ReferenceByDuration: template.referenceByDuration,
    wan3TrustedReferenceUrlPrefixes: template.trustedReferenceUrlPrefixes ?? videoConfig.trustedReferenceUrlPrefixes,
    providerOverride: template.provider,
    nanoApiModel: template.nanoApiModel,
    nanoApiFixedReferenceImages: template.nanoApiFixedReferenceImages,
  };
}

export function getTemplate(id: string | null | undefined) { return materialize(getConfiguredTemplate(id)); }
export function getActiveTemplate() { return materialize(getConfiguredActiveTemplate()); }
