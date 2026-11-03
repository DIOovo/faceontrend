import { generationTemplates } from "./generationTemplates.ts";
import { getTemplateResolutionPricing } from "./pricing.ts";

export type TemplateCatalogItem = {
  slug: string;
  title: string;
  pageTitle: string;
  seoTitle: string;
  seoDescription: string;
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
  generationActive: boolean;
  /** ISO 8601 content revision used as this template URL's sitemap lastmod. */
  updatedAt: string;
  /** Server-computed gallery price quote; undefined falls back to duration × 10. */
  creditQuote?: string;
};

/** Public homepage/subpage data derived from the single server-owned registry. */
export const templateCatalog: readonly TemplateCatalogItem[] = [...generationTemplates]
  .filter((template) => template.isActive || template.display.publicPage === true)
  .sort((a, b) => a.display.order - b.display.order)
  .map((template) => {
    const resolutionPricing = getTemplateResolutionPricing(template.id, template.durationSeconds[0]);
    return {
      slug: template.id,
      title: template.display.title,
      pageTitle: template.display.pageTitle,
      seoTitle: template.display.seoTitle,
      seoDescription: template.display.seoDescription,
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
      generationActive: template.isActive,
      updatedAt: template.display.updatedAt,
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

/**
 * Pages that stay published but must not occupy a "Find your next format" slot.
 * ai-arrest-ai and gemini-rain-couple-ai therefore have no inbound related links.
 */
const recommendationExcludedSlugs = new Set(["ai-arrest-ai", "gemini-rain-couple-ai"]);
const recommendationsPerTemplate = 3;
const minimumInboundRecommendations = 2;
const templateOrder = new Map(generationTemplates.map((template) => [template.id, template.display.order]));

function compareNewest(a: TemplateCatalogItem, b: TemplateCatalogItem): number {
  return (templateOrder.get(b.slug) ?? 0) - (templateOrder.get(a.slug) ?? 0) || a.slug.localeCompare(b.slug);
}

type RecommendationSlot = { slug: string; locked: boolean };

/** Homepage filters are Cinematic, Comedy, and Dance & music. There is no Sketch collection. */
function initialRecommendationSlots(source: TemplateCatalogItem): RecommendationSlot[] {
  const eligible = templateCatalog.filter((template) => (
    template.slug !== source.slug && !recommendationExcludedSlugs.has(template.slug)
  ));
  const sameCategory = eligible
    .filter((template) => template.collection === source.collection)
    .sort(compareNewest);
  const otherCategories = eligible
    .filter((template) => template.collection !== source.collection)
    .sort(compareNewest);
  return [...sameCategory, ...otherCategories].slice(0, recommendationsPerTemplate).map((template, index) => ({
    slug: template.slug,
    locked: index < sameCategory.length,
  }));
}

function recommendationInbound(graph: ReadonlyMap<string, readonly RecommendationSlot[]>): Map<string, number> {
  const counts = new Map(templateCatalog.map((template) => [template.slug, 0]));
  for (const slots of graph.values()) {
    for (const slot of slots) counts.set(slot.slug, (counts.get(slot.slug) ?? 0) + 1);
  }
  return counts;
}

/**
 * Same-category picks stay. Filler slots start as the newest other templates,
 * then move to an under-linked template when that template would otherwise
 * have fewer than the minimum inbound links. Donors are fillers whose current
 * target already exceeds that minimum.
 */
function balanceRecommendationGraph(graph: Map<string, RecommendationSlot[]>): void {
  const recommendable = templateCatalog.filter((template) => !recommendationExcludedSlugs.has(template.slug));
  for (let attempt = 0; attempt < recommendable.length * recommendationsPerTemplate; attempt += 1) {
    const inbound = recommendationInbound(graph);
    const underlinked = recommendable
      .filter((template) => (inbound.get(template.slug) ?? 0) < minimumInboundRecommendations)
      .sort(compareNewest);
    const target = underlinked[0];
    if (!target) return;

    const donors: { sourceSlug: string; index: number; surplus: number; currentOrder: number }[] = [];
    for (const source of templateCatalog) {
      const slots = graph.get(source.slug);
      if (!slots || source.slug === target.slug || slots.some((slot) => slot.slug === target.slug)) continue;
      slots.forEach((slot, index) => {
        if (slot.locked) return;
        const surplus = (inbound.get(slot.slug) ?? 0) - minimumInboundRecommendations;
        if (surplus <= 0) return;
        donors.push({
          sourceSlug: source.slug,
          index,
          surplus,
          currentOrder: templateOrder.get(slot.slug) ?? 0,
        });
      });
    }
    donors.sort((a, b) => (
      b.surplus - a.surplus
      || a.currentOrder - b.currentOrder
      || a.sourceSlug.localeCompare(b.sourceSlug)
      || a.index - b.index
    ));
    const donor = donors[0];
    if (!donor) {
      throw new Error(`Cannot give ${target.slug} ${minimumInboundRecommendations} inbound template links without removing a same-category recommendation.`);
    }
    const slots = graph.get(donor.sourceSlug);
    if (!slots) throw new Error(`Missing recommendation slots for ${donor.sourceSlug}.`);
    slots[donor.index] = { slug: target.slug, locked: false };
  }
  throw new Error("Template recommendation balancing did not converge.");
}

function buildRecommendationGraph(): ReadonlyMap<string, readonly string[]> {
  const graph = new Map(templateCatalog.map((template) => [template.slug, initialRecommendationSlots(template)]));
  balanceRecommendationGraph(graph);
  const inbound = recommendationInbound(graph);
  for (const template of templateCatalog) {
    const count = inbound.get(template.slug) ?? 0;
    if (recommendationExcludedSlugs.has(template.slug)) {
      if (count !== 0) throw new Error(`${template.slug} must not be a related-template target.`);
    } else if (count < minimumInboundRecommendations) {
      throw new Error(`${template.slug} has only ${count} inbound related links.`);
    }
  }
  return new Map([...graph].map(([slug, slots]) => [slug, slots.map((slot) => slot.slug)]));
}

const recommendationsBySlug = buildRecommendationGraph();

export function getRecommendedTemplates(templateId: string): readonly TemplateCatalogItem[] {
  return (recommendationsBySlug.get(templateId) ?? [])
    .map((slug) => templateCatalog.find((template) => template.slug === slug))
    .filter((template): template is TemplateCatalogItem => Boolean(template));
}

/** Spaced public name used as related-link anchor text, taken from the page H1. */
export function templateRecommendationLabel(pageTitle: string): string {
  return pageTitle.replace(/ (?:Dance |Prank )?Video Generator$/, "");
}
