import assert from "node:assert/strict";
import test from "node:test";
import { publicSitemapEntries } from "../lib/config/publicSitemap.ts";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { blogPosts } from "../lib/config/blog.ts";

const lastmodPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;
const taskToday = Date.parse("2026-11-06T16:12:17+08:00");
const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

test("sitemap lastmod comes from content revisions and includes the guide", () => {
  const entries = publicSitemapEntries();
  const urls = entries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes("https://faceontrend.com"));
  assert.ok(urls.includes("https://faceontrend.com/ai-video-guide"));
  assert.ok(urls.includes("https://faceontrend.com/blog"));
  assert.ok(urls.includes("https://faceontrend.com/nano-banana-image-generator"));
  assert.ok(urls.includes("https://faceontrend.com/nano-banana-video"));
  for (const post of blogPosts) {
    assert.equal(entries.find((entry) => entry.url === `https://faceontrend.com${post.path}`)?.lastModified, post.publishedAt);
  }
  for (const template of templateCatalog) {
    assert.ok(urls.includes(`https://faceontrend.com/templates/${template.slug}`));
  }

  for (const entry of entries) {
    assert.match(entry.lastModified, lastmodPattern, entry.url);
    assert.equal(entry.url.includes("sitemap"), false);
  }

  const home = entries.find((entry) => entry.url === "https://faceontrend.com");
  assert.ok(home);
  const homeTime = Date.parse(home.lastModified);
  assert.ok(homeTime <= taskToday);
  assert.ok(taskToday - homeTime < sevenDaysMs, home.lastModified);
  assert.equal(home.changeFrequency, "daily");
  assert.equal(home.priority, 1);

  const guide = entries.find((entry) => entry.url === "https://faceontrend.com/ai-video-guide");
  assert.equal(guide?.lastModified, "2026-11-06T16:12:17+08:00");

  for (const template of templateCatalog) {
    const entry = entries.find((item) => item.url === `https://faceontrend.com/templates/${template.slug}`);
    assert.equal(entry?.lastModified, template.updatedAt);
    assert.equal(entry?.changeFrequency, "weekly");
    assert.equal(entry?.priority, 0.8);
  }
});

test("sitemap lists the indexable public pages with real revision dates", () => {
  const entries = publicSitemapEntries();
  const urls = entries.map((entry) => entry.url);

  const expected = new Map([
    ["https://faceontrend.com/pricing", { lastModified: "2026-11-06T16:12:17+08:00", changeFrequency: "weekly", priority: 0.7 }],
    ["https://faceontrend.com/privacy", { lastModified: "2026-11-01T21:49:16+08:00", changeFrequency: "monthly", priority: 0.4 }],
    ["https://faceontrend.com/ai-models", { lastModified: "2026-10-27T20:53:55+08:00", changeFrequency: "monthly", priority: 0.5 }],
    ["https://faceontrend.com/about", { lastModified: "2026-10-27T20:53:55+08:00", changeFrequency: "monthly", priority: 0.4 }],
    ["https://faceontrend.com/terms", { lastModified: "2026-10-27T20:53:55+08:00", changeFrequency: "monthly", priority: 0.4 }],
    ["https://faceontrend.com/acceptable-use-policy", { lastModified: "2026-10-27T20:53:55+08:00", changeFrequency: "monthly", priority: 0.4 }],
    ["https://faceontrend.com/refund", { lastModified: "2026-10-27T20:53:55+08:00", changeFrequency: "monthly", priority: 0.4 }],
    ["https://faceontrend.com/templates", { lastModified: "2026-11-06T16:12:17+08:00", changeFrequency: "weekly", priority: 0.7 }],
  ]);

  for (const [url, expectedEntry] of expected) {
    const entry = entries.find((item) => item.url === url);
    assert.ok(entry, `${url} is missing from the sitemap`);
    assert.equal(entry?.lastModified, expectedEntry.lastModified, url);
    assert.equal(entry?.changeFrequency, expectedEntry.changeFrequency, url);
    assert.equal(entry?.priority, expectedEntry.priority, url);
  }

  // Locale homes stay published but are excluded while their translations are incomplete.
  for (const localeUrl of ["https://faceontrend.com/es", "https://faceontrend.com/de", "https://faceontrend.com/it"]) {
    assert.equal(urls.includes(localeUrl), false, `${localeUrl} should not be indexed yet`);
  }

  const forbidden = [
    "/api/",
    "/login",
    "/account",
    "/history",
    "/one-time/",
    "/admin",
    "/moderation-test",
  ];
  for (const url of urls) {
    assert.equal(forbidden.some((prefix) => url.replace("https://faceontrend.com", "").startsWith(prefix)), false, url);
  }
});
