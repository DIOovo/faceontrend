import { generationTemplates } from "./generationTemplates.ts";
import { getTemplateResolutionPricing } from "./pricing.ts";

export type TemplateCatalogItem = {
  slug: string;
  title: string;
  pageTitle: string;
  seoTitle: string;
  seoDescription: string;
  heroDescription?: string;
  shortTitle: string;
  category: string;
  description: string;
  destinationUrl?: string;
  previewVideoUrl?: string;
  demoVideoUrl?: string;
  previewHasSidebars?: boolean;
  posterUrl?: string;
  collection: "Cinematic" | "Comedy" | "Dance & music";
  supportedDurationSeconds: readonly number[];
  legacySlugs?: readonly string[];
  tone: "lime" | "blue" | "rose" | "amber" | "violet" | "slate" | "cyan";
  showFile?: string;
  /** ISO 8601 content revision used as this template URL's sitemap lastmod. */
  updatedAt: string;
  publishedAt: string;
  /** Server-computed gallery price quote; undefined falls back to duration × 10. */
  creditQuote?: string;
};

/** Public homepage/subpage data derived from the single server-owned registry. */
export const templateCatalog: readonly TemplateCatalogItem[] = [...generationTemplates]
  .filter((template) => template.display.publicPage !== false)
  .sort((a, b) => a.display.order - b.display.order)
  .map((template) => {
    const resolutionPricing = getTemplateResolutionPricing(template.id, template.durationSeconds[0]);
    return {
      slug: template.id,
      title: template.display.title,
      pageTitle: template.display.pageTitle,
      seoTitle: template.display.seoTitle,
      seoDescription: template.display.seoDescription,
      heroDescription: template.display.heroDescription,
      shortTitle: template.display.shortTitle,
      category: template.display.category,
      description: template.display.description,
      destinationUrl: template.display.destinationUrl,
      previewVideoUrl: template.display.previewVideoUrl,
      previewHasSidebars: template.display.previewHasSidebars,
      posterUrl: template.display.posterUrl,
      collection: template.display.collection,
      supportedDurationSeconds: template.durationSeconds,
      legacySlugs: template.display.legacySlugs,
      tone: template.display.tone,
      showFile: template.display.showFile,
      updatedAt: template.display.updatedAt,
      publishedAt: template.display.publishedAt,
      creditQuote: resolutionPricing
        ? `From ${Math.min(...resolutionPricing.map((item) => item.credits))} Credits`
        : undefined,
    };
  });

export type TemplateSlug = (typeof generationTemplates)[number]["id"];

export function getTemplateBySlug(slug: string): TemplateCatalogItem | undefined {
  return templateCatalog.find(
    (template) => template.slug === slug || template.legacySlugs?.includes(slug)
  );
}
