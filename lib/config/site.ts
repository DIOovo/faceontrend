import { siteProfile } from "./siteProfile.ts";

export type SupportedLocale = "en" | "es" | "de" | "it";

function productionValue(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  if (process.env.NODE_ENV === "production" && !value) {
    throw new Error(`${name}_NOT_CONFIGURED`);
  }
  return value || fallback;
}

function siteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (
    process.env.NODE_ENV === "production" &&
    (!value || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(value))
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL_NOT_CONFIGURED");
  }
  return (value || siteProfile.domain).replace(/\/$/, "");
}

export const site = {
  // Keep the legacy payment site ID so delayed and historical Waffo webhooks
  // continue to validate after the public brand migration.
  id: "pioneertemplate",
  brand: process.env.NEXT_PUBLIC_BRAND?.trim() || siteProfile.brand,
  shortBrand: process.env.NEXT_PUBLIC_SHORT_BRAND?.trim() || siteProfile.shortBrand,
  logoPath: "/logo.svg",
  url: siteUrl(),
  supportEmail: productionValue("SUPPORT_EMAIL", siteProfile.supportEmail),
  defaultLocale: "en" as SupportedLocale,
  locales: ["en", "es", "de", "it"] as const,
  namespace: siteProfile.slug.replace(/[^a-z0-9]+/g, "_"),
  downloadFilePrefix: siteProfile.slug,
  clientEventPrefix: siteProfile.slug,
  copyrightYear: 2026,
} as const;
