import { templateCatalog, type TemplateCatalogItem } from "./templateCatalog.ts";

/** Canonical public slugs; these groups don't change the gallery's collections. */
export const TEMPLATE_TOPIC_GROUPS: readonly (readonly string[])[] = [
  ["halloween-dance-ai", "jisoo-addicted-dance-ai", "bad-times-ai", "dime-dime-baby-ai", "chipmunks-dance-ai", "hop-hop-hop-ai", "toc-toc-dance-ai", "wassup-in-a-minute-ai", "burning-bridges-ai", "dame-hombro-ai", "tiny-desk-ai"],
  ["ai-arrest-ai", "bulin-47-ai", "closing-door-prank-ai", "my-ride-is-here-ai", "epic-dunk-ai"],
  ["damon-salvatore-ai", "end-of-watch-ai", "58th-floor-ai"],
  ["first-time-at-a-fancy-restaurant-ai", "first-time-in-a-fancy-cafe-ai", "window-peeper-ai", "jme-ai-video", "money-flex-ai", "millionaire-ai", "coffee-making-ai", "flamingo-float-ai", "2027-new-year-ai-trend", "bicep-heart-ai"],
];

export function getRelatedTemplates(slug: string, catalog: readonly TemplateCatalogItem[] = templateCatalog): TemplateCatalogItem[] {
  const current = catalog.find(item => item.slug === slug);
  if (!current) return [];
  const bySlug = new Map(catalog.map(item => [item.slug, item]));
  const groups = TEMPLATE_TOPIC_GROUPS.map(group => group.flatMap(id => bySlug.has(id) ? [bySlug.get(id)!] : []));
  // Future ungrouped formats join the trend group until the owner assigns them.
  groups[groups.length - 1].push(...catalog.filter(item => !TEMPLATE_TOPIC_GROUPS.some(group => group.includes(item.slug))));
  const groupIndex = groups.findIndex(group => group.some(item => item.slug === slug));
  const group = groups[groupIndex];
  const index = group.findIndex(item => item.slug === slug);
  const peers = [...group.slice(index + 1), ...group.slice(0, index)];
  const otherGroups = [...groups.slice(groupIndex + 1), ...groups.slice(0, groupIndex)].filter(items => items.length);
  const nextGroup = otherGroups[0];
  // One cross-topic link connects each topic to the next, keeping all groups reachable.
  const bridge = nextGroup?.[index % nextGroup.length];
  const candidates = [...peers, ...otherGroups.flat()];
  const primary = candidates.filter(item => item.slug !== slug && item.slug !== bridge?.slug).slice(0, 4);
  return [...primary, ...(bridge ? [bridge] : [])];
}
