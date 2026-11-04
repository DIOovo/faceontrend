import assert from "node:assert/strict";
import test from "node:test";
import { getLatestTemplates, getPopularTemplates, LATEST_WINDOW_MS, POPULAR_TEMPLATE_SLUGS } from "../lib/config/homeCollections.ts";

const published = Date.parse("2026-11-04T12:00:00+08:00");
const fresh = { slug: "new-video", publishedAt: new Date(published).toISOString() };

test("Latest includes first publication and expires exactly after seven days", () => {
  assert.equal(getLatestTemplates([fresh], published - 1).length, 0);
  assert.equal(getLatestTemplates([fresh], published).length, 1);
  assert.equal(getLatestTemplates([fresh], published + LATEST_WINDOW_MS - 1).length, 1);
  assert.equal(getLatestTemplates([fresh], published + LATEST_WINDOW_MS).length, 0);
  assert.equal(getLatestTemplates([{ ...fresh, publishedAt: "invalid" }], published).length, 0);
});

test("Latest uses first publication, not a later SEO revision, and preserves All templates", () => {
  const edited = { ...fresh, updatedAt: "2026-11-20T12:00:00+08:00" };
  const catalog = [edited];
  assert.deepEqual(getLatestTemplates(catalog, published + LATEST_WINDOW_MS), []);
  assert.deepEqual(catalog, [edited]);
});

test("all recent additions appear newest first without a six-video limit or catalog mutation", () => {
  const catalog = Array.from({ length: 9 }, (_, index) => ({
    slug: `video-${index}`, publishedAt: new Date(published + index * 1000).toISOString(),
  }));
  const before = [...catalog];
  assert.deepEqual(getLatestTemplates(catalog, published + 10_000).map((item) => item.slug), [...catalog].reverse().map((item) => item.slug));
  assert.deepEqual(catalog, before);
});

test("Popular picks follows only the owner list, ignores newly added and unavailable videos", () => {
  const catalog = [fresh, ...POPULAR_TEMPLATE_SLUGS.map((slug) => ({ ...fresh, slug }))].reverse();
  assert.deepEqual(getPopularTemplates(catalog).map((item) => item.slug), POPULAR_TEMPLATE_SLUGS);
  assert.deepEqual(getPopularTemplates([fresh]), []);
  assert.deepEqual(getPopularTemplates(catalog.filter((item) => item.slug !== POPULAR_TEMPLATE_SLUGS[0])).map((item) => item.slug), POPULAR_TEMPLATE_SLUGS.slice(1));
});
