import type { AspectRatio } from "./aspectRatios.ts";
import { siteProfile } from "./siteProfile.ts";
import { findReferenceVersion } from "./referenceVersions.ts";
import { generationTemplates } from "./generationTemplates.ts";

export const R2_VIDEO_BUCKET = "vidoro-assets";
export const R2_VIDEO_ORIGIN = "https://assets.vidoro.io";

export type GenerationMode = "reference-edit" | "reference-images" | "image-scene" | "dance-edit";

export function requiresReferenceVideo(mode: GenerationMode | undefined): boolean {
  return mode !== "image-scene" && mode !== "reference-images";
}

export interface VideoTemplate {
  id: string;
  title: Record<"en" | "es" | "de" | "it", string>;
  model: "wan3.0-video";
  prompt: string;
  durationSeconds: readonly number[];
  resolutions: readonly ("480P" | "720P" | "1080P")[];
  aspectRatios: readonly AspectRatio[];
  audio: boolean;
  promptExtend: false;
  referenceByDuration: Partial<Record<number, string>>;
  /** Binds one template to a non-default provider. Templates without it keep the site-wide SeeAPI/Bailian choice. */
  provider?: "nanoapi";
  nanoApiModel?: "seedance-2.5";
  /** Private R2 template images, appended after customer uploads in this order. */
  nanoApiFixedReferenceImages?: readonly string[];
  generationMode?: GenerationMode;
  generationPaused?: boolean;
  minPhotos?: number;
  maxPhotos?: number;
  trustedReferenceUrlPrefixes?: readonly string[];
}

export function resolveReferenceVideoSource(
  value: string,
  trustedPrefixes: readonly string[]
): { type: "storage"; path: string } | { type: "https"; url: string } {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith("//")) {
      throw new Error("WAN3_REFERENCE_URL_NOT_ALLOWED");
    }
    return { type: "storage", path: value };
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname) ||
    hostname.includes(":") ||
    /%(?:2e|2f|5c)/i.test(url.pathname) ||
    !/\.(?:mp4|mov|m4v|webm)$/i.test(url.pathname)
  ) {
    throw new Error("WAN3_REFERENCE_URL_NOT_ALLOWED");
  }

  const allowed = trustedPrefixes.some((prefix) => {
    let trusted: URL;
    try {
      trusted = new URL(prefix);
    } catch {
      return false;
    }
    return (
      trusted.protocol === "https:" &&
      !trusted.username &&
      !trusted.password &&
      !trusted.search &&
      !trusted.hash &&
      trusted.pathname.endsWith("/") &&
      !/%(?:2e|2f|5c)/i.test(trusted.pathname) &&
      url.origin === trusted.origin &&
      url.pathname.startsWith(trusted.pathname)
    );
  });
  if (!allowed) throw new Error("WAN3_REFERENCE_URL_NOT_ALLOWED");
  return { type: "https", url: url.toString() };
}

export function r2VideoUrl(folder: string, file: string): string {
  const cleanFolder = folder.trim().replace(/^\/+|\/+$/g, "");
  const cleanFile = file.trim().replace(/^\/+/, "");
  if (
    !cleanFolder || !cleanFile ||
    cleanFolder.split("/").some((part) => !part || part === "." || part === "..") ||
    cleanFile.split("/").some((part) => !part || part === "." || part === "..") ||
    /[?#\\]/.test(cleanFolder) || /[?#\\]/.test(cleanFile)
  ) {
    throw new Error("R2_VIDEO_PATH_INVALID");
  }
  const encoded = [...cleanFolder.split("/"), ...cleanFile.split("/")]
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `${R2_VIDEO_ORIGIN}/${encoded}`;
}

const configuredR2Folder: string = siteProfile.video.r2Folder;
const configuredDemoVideoUrls = siteProfile.video.demoVideos.map((file) =>
  r2VideoUrl(configuredR2Folder, file)
);
const configuredGeneratorDemoVideoUrl = siteProfile.video.generatorDemoVideo
  ? r2VideoUrl(configuredR2Folder, siteProfile.video.generatorDemoVideo)
  : undefined;

/** Public media defaults plus the single FaceOnTrend template registry. */
export const videoConfig = {
  provider: "wan3" as const,
  generatorDemoVideoUrl: configuredGeneratorDemoVideoUrl,
  demoVideoUrls: configuredDemoVideoUrls,
  trustedReferenceUrlPrefixes: configuredR2Folder
    ? [`${R2_VIDEO_ORIGIN}/${configuredR2Folder.replace(/^\/+|\/+$/g, "")}/`]
    : [],
  templates: generationTemplates,
} as const;

export function getGeneratorDemoVideoUrl(config: {
  generatorDemoVideoUrl?: string;
} = videoConfig): string | undefined {
  return config.generatorDemoVideoUrl?.trim() || undefined;
}

export function getDemoVideoUrls(config: {
  demoVideoUrls?: readonly string[];
  demoVideoUrl?: string;
} = videoConfig): readonly string[] {
  if (config.demoVideoUrls !== undefined) {
    return config.demoVideoUrls.map((url) => url.trim()).filter(Boolean);
  }
  const legacyUrl = config.demoVideoUrl?.trim();
  return legacyUrl ? [legacyUrl] : [];
}

export function getTemplate(id: string | null | undefined): VideoTemplate | undefined {
  if (id === "the-office-car-ai") {
    const current = getTemplate("careless-whisper-car-ai");
    return current ? { ...current, id } : undefined;
  }
  const template = videoConfig.templates.find(item => item.id === id && item.display.publicPage !== false);
  if (template) return template;
  const resolved = findReferenceVersion(id);
  if (!resolved) return undefined;
  const { parent, version } = resolved;
  return { ...parent, id: version.id, title: Object.fromEntries(Object.entries(parent.title).map(([lang, name]) => [lang, `${name} (${version.label})`])) as VideoTemplate["title"], prompt: version.prompt ?? parent.prompt, minPhotos: version.minPhotos ?? parent.minPhotos, maxPhotos: version.maxPhotos ?? parent.maxPhotos, aspectRatios: parent.nanoApiModel === "seedance-2.5" ? parent.aspectRatios : version.aspectRatio ? [version.aspectRatio] : parent.aspectRatios, durationSeconds: version.supportedDurations ? [...version.supportedDurations] : [version.duration], referenceByDuration: version.referenceByDuration ?? (version.reference ? { [version.duration]: version.reference } : {}) };
}

export function getActiveTemplate(): VideoTemplate | undefined {
  return videoConfig.templates.find((template) => template.display.publicPage !== false);
}

export function videoConfigurationReady(templateId?: string): boolean {
  const template = templateId ? getTemplate(templateId) : getActiveTemplate();
  return Boolean(
    template && !template.generationPaused &&
      (template.provider === "nanoapi" || template.prompt.trim()) &&
      (!requiresReferenceVideo(template.generationMode) ||
        template.durationSeconds.every((duration) => Boolean(template.referenceByDuration[duration])))
  );
}
