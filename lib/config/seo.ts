import { nanoBanana } from "./nanoBanana.ts";
import type { SupportedLocale } from "./site";
import { templateCatalog } from "./templateCatalog.ts";
import { siteProfile } from "./siteProfile.ts";

export interface SeoPage {
  path: string;
  locale: SupportedLocale;
  title: string;
  description: string;
  h1: string;
  contentKey: "home" | "keyword" | "pricing" | "about" | "terms" | "privacy" | "aup" | "models" | "nanoBananaImage" | "nanoBananaVideo";
}

export const seoConfig = {
  primaryKeyword: siteProfile.primaryKeyword,
  pages: [
    { path: "/", locale: "en", title: siteProfile.metaTitle, description: siteProfile.metaDescription, h1: siteProfile.homeTitle, contentKey: "home" },
    { path: "/ai-video-guide", locale: "en", title: "AI Video Generator Guide | FaceOnTrend", description: `Read the AI video generator guide: follow three steps, explore ${templateCatalog.length} formats, compare credits and learn how failed generations return reserved credits.`, h1: "AI video generator guide", contentKey: "keyword" },
    { path: nanoBanana.videoHref, locale: "en", title: "Nano Banana Video Generator – Image to Video | FaceOnTrend", description: "Turn a Nano Banana image into a short AI video. Upload a photo, pick a template, and choose 480P, 720P, or 1080P. Celebrity Red Carpet starts at 67 credits.", h1: "Nano Banana Video Generator", contentKey: "nanoBananaVideo" },
    { path: nanoBanana.href, locale: "en", title: "Nano Banana 3 Image Generator | FaceOnTrend", description: "Use Nano Banana 3 to create or edit PNG images from a prompt and one optional photo. Choose 1K, 2K, or 4K. From 10 credits per image.", h1: "Nano Banana 3 Image Generator", contentKey: "nanoBananaImage" },
    { path: "/pricing", locale: "en", title: "Pricing and Credits | FaceOnTrend", description: `Compare AI video credits across ${templateCatalog.length} formats at 480P, 720P and 1080P, or get a $9.99 One-Time Pass for 720P at the shortest available duration.`, h1: "Pricing and credits", contentKey: "pricing" },
    { path: "/about", locale: "en", title: "About | FaceOnTrend", description: "Learn about FaceOnTrend, an independent AI video service, its operator, photo permissions, credit-based generation and ways to contact support.", h1: "About FaceOnTrend", contentKey: "about" },
    { path: "/ai-models", locale: "en", title: "AI Models | FaceOnTrend", description: "Explore the AI models behind FaceOnTrend video formats, with template-specific durations, resolutions and aspect ratios for photo-based generation.", h1: "AI models", contentKey: "models" },
    { path: "/terms", locale: "en", title: "Terms of Service | FaceOnTrend", description: "Read the FaceOnTrend Terms of Service covering accounts, photo permissions, AI video generation, Credits, One-Time Passes and rights to use results.", h1: "Terms of Service", contentKey: "terms" },
    { path: "/privacy", locale: "en", title: "Privacy Policy | FaceOnTrend", description: "Read the FaceOnTrend Privacy Policy for how account details, uploaded photos, generated videos, moderation and order data are handled and protected.", h1: "Privacy Policy", contentKey: "privacy" },
    { path: "/acceptable-use-policy", locale: "en", title: "Acceptable Use Policy | FaceOnTrend", description: "Read the FaceOnTrend Acceptable Use Policy for photo permissions, prohibited content, likeness rights and safety checks before AI video generation.", h1: "Acceptable Use Policy", contentKey: "aup" },
  ] satisfies SeoPage[],
  localeHomes: { en: "/" } satisfies Partial<Record<SupportedLocale, string>>,
} as const;

export function seoPage(path: string): SeoPage | undefined {
  return seoConfig.pages.find((page) => page.path === path);
}
