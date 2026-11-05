import type { Metadata } from "next";
import { pageShareKey, pageShareMetadata } from "./seo/pageShareImages";
import { site } from "./config/site";
import { seoConfig, seoPage } from "./config/seo";

export const SEO = Object.fromEntries(seoConfig.pages.map((page) => [page.path, page]));
export const SITEMAP_PATHS = seoConfig.pages.map((page) => page.path);
export function absoluteUrl(path: string) { return `${site.url}${path === "/" ? "" : path}`; }

function languageAlternates(path: string): Record<string, string> | undefined {
  const homes = Object.values(seoConfig.localeHomes) as string[];
  if (homes.length < 2 || !homes.includes(path)) return undefined;
  return {
    ...Object.fromEntries(Object.entries(seoConfig.localeHomes).map(([locale, localePath]) => [locale, absoluteUrl(localePath)])),
    "x-default": absoluteUrl(seoConfig.localeHomes.en),
  };
}

export function seoMetadata(path: string): Metadata {
  const page = seoPage(path);
  if (!page) throw new Error(`SEO_PAGE_NOT_CONFIGURED:${path}`);
  const imageKey = pageShareKey(path);
  const share = imageKey ? pageShareMetadata(imageKey) : {};
  return {
    ...share,
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: absoluteUrl(page.path), languages: languageAlternates(page.path) },
    openGraph: { ...share.openGraph, title: page.title, description: page.description, url: absoluteUrl(page.path), siteName: site.brand, type: "website" },
    twitter: { ...share.twitter, card: "summary_large_image", title: page.title, description: page.description },
  };
}
