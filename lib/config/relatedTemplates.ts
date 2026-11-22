import { templateCatalog, type TemplateCatalogItem } from "./templateCatalog.ts";

/** Existing editorial group lists used by home/guide body links; not Related recommendations. */
export const TEMPLATE_TOPIC_GROUPS: readonly (readonly string[])[] = [
  ["halloween-dance-ai", "jisoo-addicted-dance-ai", "bad-times-ai", "dime-dime-baby-ai", "chipmunks-dance-ai", "hop-hop-hop-ai", "toc-toc-dance-ai", "wassup-in-a-minute-ai", "burning-bridges-ai", "dame-hombro-ai", "tiny-desk-ai"],
  ["ai-arrest-ai", "bulin-47-ai", "closing-door-prank-ai", "my-ride-is-here-ai", "epic-dunk-ai"],
  ["damon-salvatore-ai", "end-of-watch-ai", "58th-floor-ai"],
  ["first-time-at-a-fancy-restaurant-ai", "first-time-in-a-fancy-cafe-ai", "window-peeper-ai", "jme-ai-video", "money-flex-ai", "millionaire-ai", "coffee-making-ai", "flamingo-float-ai", "2027-new-year-ai-trend", "bicep-heart-ai"],
];

export function getRelatedTemplates(slug: string, catalog: readonly TemplateCatalogItem[] = templateCatalog): TemplateCatalogItem[] {
  const current = catalog.find(item => item.slug === slug);
  if (!current) return [];
  // Match /templates: the catalog is already in display order; collection is its group.
  const group = catalog.filter(item => item.collection === current.collection);
  const index = group.findIndex(item => item.slug === slug);
  // Keep a contiguous six-item window, including the current template.
  const first = Math.min(Math.max(index - 2, 0), Math.max(group.length - 6, 0));
  return [...group.slice(index + 1, first + 6), ...group.slice(first, index).reverse()];
}
