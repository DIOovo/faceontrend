import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { canonicalTemplateRoutes, resolveTemplatePathname } from "../lib/config/templateRoutes.ts";
import { publicSitemapEntries } from "../lib/config/publicSitemap.ts";
import { gtaLoadingScreen } from "../lib/config/gtaLoadingScreen.ts";
import { templateCatalog, getTemplateBySlug } from "../lib/config/templateCatalog.ts";
import { getRelatedTemplates } from "../lib/config/relatedTemplates.ts";
import { getTemplateEditorialContent } from "../lib/config/templateEditorialContent.ts";
import { resolveTemplateDisplayMedia } from "../lib/config/templateDisplayMedia.ts";
import { buildTemplateStructuredData } from "../lib/seo/templateStructuredData.ts";
import { splitTemplateMentions } from "../lib/seo/templateMentions.ts";

const require = createRequire(import.meta.url);
const { pathToRegexp } = require("next/dist/compiled/path-to-regexp") as { pathToRegexp: (source: string) => RegExp };

test("canonical template whitelist exactly follows the sitemap", () => {
  const urls = publicSitemapEntries().map(entry => entry.url).filter(url => /^\/templates\/[^/]+$/.test(new URL(url).pathname));
  assert.deepEqual([...canonicalTemplateRoutes.values()].map(route => route.url), urls);
  assert.deepEqual(new Set(canonicalTemplateRoutes.keys()), new Set([
    ...templateCatalog.map((template) => template.slug), gtaLoadingScreen.id,
  ]));
  for (const route of canonicalTemplateRoutes.values()) {
    assert.equal(resolveTemplatePathname(route.pathname).kind, "render");
    assert.deepEqual(resolveTemplatePathname(route.pathname + "/"), { kind: "redirect", canonical: route });
    if (route.slug.endsWith("-ai")) assert.deepEqual(resolveTemplatePathname(route.pathname.slice(0, -3)), { kind: "redirect", canonical: route });
  }
});

test("only exact slugs or one appended -ai suffix can resolve", () => {
  for (const slug of ["bulin-47", "bad-times", "ai-arrest"]) {
    const result = resolveTemplatePathname(`/templates/${slug}`);
    assert.equal(result.kind, "redirect");
    assert.equal(result.canonical.slug, `${slug}-ai`);
    assert.equal(resolveTemplatePathname(result.canonical.pathname).kind, "render");
  }
  for (const slug of ["bad-time", "bulin", "xyz", "badtimes-ai", "windowpeeper", "endofwatch", "bad-times-ai-ai", "gemini-rain-couple", "gemini-rain-couple-ai"]) {
    assert.equal(resolveTemplatePathname(`/templates/${slug}`).kind, "not-found", slug);
  }
  assert.equal(getTemplateBySlug("bulin-47"), undefined);
  assert.equal(getTemplateBySlug("windowpeeper"), undefined);
});

test("template trailing slashes bypass generic 308 normalization, other routes keep it", async () => {
  const { default: config } = await import("../next.config.ts");
  assert.equal(config.skipTrailingSlashRedirect, true);
  const redirects = await config.redirects!();
  const slashRule = redirects.find(rule => "statusCode" in rule && rule.statusCode === 308)!;
  const matches = pathToRegexp(slashRule.source);
  for (const pathname of ["/pricing/", "/templates/", "/about/", "/sitemap.xml/", "/api/auth/callback/", "/templates/bulin-47-ai/opengraph-image/bulin-47-ai/"]) assert.ok(matches.test(pathname), pathname);
  for (const pathname of ["/", "/pricing", "/templates/bulin-47/", "/templates/bulin-47-ai/", "/templates/xyz/"]) assert.equal(matches.test(pathname), false, pathname);
});

test("related links, inline links and structured breadcrumb items target only canonical paths", () => {
  const paths = new Set([...canonicalTemplateRoutes.values()].map(route => route.pathname));
  for (const template of templateCatalog) {
    for (const sibling of getRelatedTemplates(template.slug)) assert.ok(paths.has(`/templates/${sibling.slug}`));
    const content = getTemplateEditorialContent(template.slug)!;
    for (const paragraph of content.paragraphs) for (const part of splitTemplateMentions(paragraph, template.slug)) if (part.href) assert.ok(paths.has(part.href));
    const data = buildTemplateStructuredData({ template: resolveTemplateDisplayMedia(template), editorialContent: content, siteUrl: "https://faceontrend.com" });
    const breadcrumbs = data[0];
    assert.ok("itemListElement" in breadcrumbs);
    assert.ok(paths.has(new URL(breadcrumbs.itemListElement[2].item).pathname));
  }
});

test("Careless Whisper has one canonical route and redirects its historical Office address",()=>{
 const canonical=canonicalTemplateRoutes.get("careless-whisper-car-ai")!;
 assert.ok(canonical);assert.equal(canonicalTemplateRoutes.has("the-office-car-ai"),false);
 for(const path of ["/templates/the-office-car-ai","/templates/the-office-car-ai/"])assert.deepEqual(resolveTemplatePathname(path),{kind:"redirect",canonical});
 assert.equal(resolveTemplatePathname(canonical.pathname).kind,"render");
 assert.equal(getTemplateBySlug(canonical.slug)?.seoTitle,"Careless Whisper Car AI Video Generator | FaceOnTrend");
});
