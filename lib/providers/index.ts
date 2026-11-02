import { mockWanProvider } from "./mockWan.provider";
import { nanoApiVideoProvider } from "./nanoapiVideo.provider";
import { seeApiVideoProvider } from "./seeapiVideo.provider";
import { wan3VideoProvider } from "./wan3Video.provider";
import {
  nanoApiConfigured,
  providerIdFromStored,
} from "./providerSelection";
import { getSelectedVideoProviderId } from "./settings";
import type { VideoProvider, VideoProviderId } from "./types";

export * from "./types";

export const realGenerationEnabled = Boolean(
  (providerConfigured("bailian") || providerConfigured("seeapi") || providerConfigured("nanoapi")) &&
    process.env.REAL_GENERATION_ENABLED !== "0" &&
    process.env.REAL_GENERATION_ENABLED !== "false"
);

// 真实生成统一走 wan3.0-video(3 秒样本验证通过)。

export function providerConfigured(provider: VideoProviderId): boolean {
  if (provider === "seeapi") return Boolean(process.env.SEEAPI_API_KEY?.trim());
  if (provider === "nanoapi") return nanoApiConfigured();
  return Boolean(process.env.BAILIAN_API_KEY?.trim() && process.env.BAILIAN_WORKSPACE_ID?.trim());
}

export class VideoProviderConfigurationError extends Error {
  constructor(public provider: VideoProviderId) {
    super(`VIDEO_PROVIDER_NOT_CONFIGURED:${provider}`);
  }
}

function realProvider(provider: VideoProviderId): VideoProvider {
  if (!providerConfigured(provider)) throw new VideoProviderConfigurationError(provider);
  if (provider === "nanoapi") return nanoApiVideoProvider;
  return provider === "seeapi" ? seeApiVideoProvider : wan3VideoProvider;
}

/**
 * A template bound to NanoAPI in the registry fails closed: without the key,
 * getProvider throws VIDEO_PROVIDER_NOT_CONFIGURED instead of silently falling
 * back to the site-wide SeeAPI/Bailian provider. Templates without a binding
 * keep the site-wide default.
 */
export async function getProvider(providerOverride?: "nanoapi"): Promise<VideoProvider> {
  if (process.env.REAL_GENERATION_ENABLED === "0" || process.env.REAL_GENERATION_ENABLED === "false") {
    return mockWanProvider;
  }
  if (providerOverride === "nanoapi") {
    if (!providerConfigured("nanoapi")) throw new VideoProviderConfigurationError("nanoapi");
    return nanoApiVideoProvider;
  }
  return realProvider(await getSelectedVideoProviderId());
}

// 轮询/续跑只使用任务行中持久化的 Provider，绝不读取当前后台默认值。
export function getProviderForJob(mock: boolean, storedProvider: string): VideoProvider {
  if (mock) return mockWanProvider;
  const provider = providerIdFromStored(storedProvider);
  if (!provider) throw new Error("JOB_PROVIDER_INVALID");
  return realProvider(provider);
}
