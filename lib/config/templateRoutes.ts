import { publicSitemapEntries } from "./publicSitemap.ts";

export type CanonicalTemplateRoute = { slug: string; pathname: string; url: string };

/** Use the exact same entries as /sitemap.xml; never maintain a second slug list. */
export const canonicalTemplateRoutes: ReadonlyMap<string, CanonicalTemplateRoute> = new Map(
  publicSitemapEntries().flatMap(entry => {
    const { pathname } = new URL(entry.url);
    const match = pathname.match(/^\/templates\/([^/]+)\/?$/);
    return match ? [[match[1], { slug: match[1], pathname, url: entry.url }] as const] : [];
  }),
);

export function resolveTemplatePathname(pathname: string):
  | { kind: "render" | "redirect"; canonical: CanonicalTemplateRoute }
  | { kind: "not-found" } {
  const match = pathname.match(/^\/templates\/([^/]+)\/?$/);
  if (!match) return { kind: "not-found" };
  const slug = match[1] === "the-office-car-ai" ? "careless-whisper-car-ai" : match[1];
  // Exactly two lookups: the requested slug, then that same slug plus -ai.
  const canonical = canonicalTemplateRoutes.get(slug) ?? canonicalTemplateRoutes.get(`${slug}-ai`);
  if (!canonical) return { kind: "not-found" };
  return { kind: pathname === canonical.pathname ? "render" : "redirect", canonical };
}
