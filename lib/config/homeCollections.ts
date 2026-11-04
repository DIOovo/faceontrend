export const LATEST_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** Owner-managed selection only. Adding a template never adds it to Popular picks. */
export const POPULAR_TEMPLATE_SLUGS: readonly string[] = [
  "jisoo-addicted-dance-ai", "first-time-in-a-fancy-cafe-ai", "damon-salvatore-ai",
  "bad-times-ai", "coffee-making-ai", "window-peeper-ai",
];

export function getLatestTemplates<T extends { publishedAt: string }>(catalog: readonly T[], now: number): T[] {
  return catalog.filter((template) => {
    const published = Date.parse(template.publishedAt);
    return Number.isFinite(published) && published <= now && now < published + LATEST_WINDOW_MS;
  }).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function getPopularTemplates<T extends { slug: string }>(catalog: readonly T[]): T[] {
  return POPULAR_TEMPLATE_SLUGS.flatMap((slug) => {
    const template = catalog.find((item) => item.slug === slug);
    return template ? [template] : [];
  });
}
