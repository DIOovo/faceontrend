import type { GlobalVideoProviderId, VideoProviderId } from "./types";

export function normalizeVideoProviderId(value: unknown): GlobalVideoProviderId | null {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  return normalized === "bailian" || normalized === "seeapi" ? normalized : null;
}

export function resolveVideoProviderId(input: {
  production: boolean;
  persisted?: unknown;
  environment?: unknown;
}): GlobalVideoProviderId {
  if (input.production) {
    const persisted = normalizeVideoProviderId(input.persisted);
    if (persisted) return persisted;
  }
  return normalizeVideoProviderId(input.environment) ?? "bailian";
}

export function nanoApiConfigured(): boolean {
  return Boolean(process.env.NANOAPI_API_KEY?.trim());
}

/**
 * Fail-closed readiness for a template bound to NanoAPI: without the key the
 * template is not ready, and there is no fallback to the site-wide provider.
 * Templates without a provider binding are always ready here.
 */
export function templateProviderReady(providerOverride?: "nanoapi" | null): boolean {
  return providerOverride !== "nanoapi" || nanoApiConfigured();
}

/** Map both new canonical values and historical Bailian provider strings. */
export function providerIdFromStored(value: string): VideoProviderId | null {
  const normalized = value.trim().toLowerCase();
  if (normalized === "seeapi" || normalized.startsWith("seeapi:")) return "seeapi";
  if (normalized === "nanoapi" || normalized.startsWith("nanoapi:")) return "nanoapi";
  if (
    normalized === "bailian" ||
    normalized.startsWith("bailian:") ||
    normalized === "wan3.0-video" ||
    normalized.startsWith("wan3.0-video:")
  ) return "bailian";
  return null;
}
