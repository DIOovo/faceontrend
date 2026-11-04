import type { SupportedLocale } from "./site";
import { siteProfile } from "./siteProfile.ts";

export interface SeoPage {
  path: string;
  locale: SupportedLocale;
  title: string;
  description: string;
  h1: string;
  contentKey: "home" | "keyword" | "pricing" | "about" | "terms" | "privacy" | "aup" | "models";
}

export const seoConfig = {
  primaryKeyword: siteProfile.primaryKeyword,
  pages: [
    { path: "/", locale: "en", title: siteProfile.metaTitle, description: siteProfile.metaDescription, h1: siteProfile.homeTitle, contentKey: "home" },
    { path: "/ai-video-guide", locale: "en", title: "AI Video Generator Guide | FaceOnTrend", description: "Learn how photo-to-video generation, moderation, credits, storage and downloads work.", h1: "AI video generator guide", contentKey: "keyword" },
    { path: "/pricing", locale: "en", title: "Pricing and Credits | FaceOnTrend", description: "Review credit packs and video generation costs.", h1: "Pricing and credits", contentKey: "pricing" },
    { path: "/about", locale: "en", title: "About | FaceOnTrend", description: "Learn how this independent AI video service works.", h1: "About FaceOnTrend", contentKey: "about" },
    { path: "/ai-models", locale: "en", title: "AI Models | FaceOnTrend", description: "Learn about the video model used by this service.", h1: "AI models", contentKey: "models" },
    { path: "/terms", locale: "en", title: "Terms of Service | FaceOnTrend", description: "Terms for accounts, content, credits and AI video generation.", h1: "Terms of Service", contentKey: "terms" },
    { path: "/privacy", locale: "en", title: "Privacy Policy | FaceOnTrend", description: "How account, image, video and order data are handled.", h1: "Privacy Policy", contentKey: "privacy" },
    { path: "/acceptable-use-policy", locale: "en", title: "Acceptable Use Policy | FaceOnTrend", description: "Rules for safe and authorized use of the AI video service.", h1: "Acceptable Use Policy", contentKey: "aup" },
  ] satisfies SeoPage[],
  localeHomes: { en: "/" } satisfies Partial<Record<SupportedLocale, string>>,
} as const;

export function seoPage(path: string): SeoPage | undefined {
  return seoConfig.pages.find((page) => page.path === path);
}
