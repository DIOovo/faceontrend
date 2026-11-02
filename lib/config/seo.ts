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
    { path: "/es", locale: "es", title: "Generador de video con IA | AI Video Studio", description: "Crea videos privados con IA a partir de una foto y una plantilla autorizada.", h1: "Crea un video con IA desde tu foto", contentKey: "home" },
    { path: "/de", locale: "de", title: "KI-Videogenerator | AI Video Studio", description: "Erstelle private KI-Videos aus einem Foto und einer autorisierten Vorlage.", h1: "Erstelle ein KI-Video aus deinem Foto", contentKey: "home" },
    { path: "/it", locale: "it", title: "Generatore video IA | AI Video Studio", description: "Crea video IA privati da una foto e da un modello autorizzato.", h1: "Crea un video IA dalla tua foto", contentKey: "home" },
    { path: "/ai-video-guide", locale: "en", title: "AI Video Generator Guide | AI Video Studio", description: "Learn how photo-to-video generation, moderation, credits, storage and downloads work.", h1: "AI video generator guide", contentKey: "keyword" },
    { path: "/pricing", locale: "en", title: "Pricing and Credits | AI Video Studio", description: "Review credit packs and video generation costs.", h1: "Pricing and credits", contentKey: "pricing" },
    { path: "/about", locale: "en", title: "About | AI Video Studio", description: "Learn how this independent AI video service works.", h1: "About AI Video Studio", contentKey: "about" },
    { path: "/ai-models", locale: "en", title: "AI Models | AI Video Studio", description: "Learn about the video model used by this service.", h1: "AI models", contentKey: "models" },
    { path: "/terms", locale: "en", title: "Terms of Service | AI Video Studio", description: "Terms for accounts, content, credits and AI video generation.", h1: "Terms of Service", contentKey: "terms" },
    { path: "/privacy", locale: "en", title: "Privacy Policy | AI Video Studio", description: "How account, image, video and order data are handled.", h1: "Privacy Policy", contentKey: "privacy" },
    { path: "/acceptable-use-policy", locale: "en", title: "Acceptable Use Policy | AI Video Studio", description: "Rules for safe and authorized use of the AI video service.", h1: "Acceptable Use Policy", contentKey: "aup" },
  ] satisfies SeoPage[],
  localeHomes: { en: "/", es: "/es", de: "/de", it: "/it" } satisfies Record<SupportedLocale, string>,
} as const;

export function seoPage(path: string): SeoPage | undefined {
  return seoConfig.pages.find((page) => page.path === path);
}
