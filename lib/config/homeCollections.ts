export const LATEST_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** Owner-managed selection only. Adding a template never adds it to Popular picks. */
export const POPULAR_TEMPLATE_SLUGS: readonly string[] = [
  "damon-salvatore-ai",
  "bad-times-ai",
  "i-love-the-smiths-ai",
  "coffee-making-ai",
  "first-time-in-a-fancy-cafe-ai",
  "fish-cutting-meme-ai",
  "manchester-united-locker-room-ai",
  "careless-whisper-car-ai",
  "dame-hombro-ai",
  "tiny-desk-ai",
  "vossi-bop-ai",
  "no-scrubs-ai",
  "drake-hotline-bling-ai",
  "christmas-pajama-dance-ai",
  "gangstas-paradise-ai",
  "dancing-dog-pool-party-ai",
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
