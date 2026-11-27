import test from "node:test";
import assert from "node:assert/strict";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { resolveTemplateDisplayMedia } from "../lib/config/templateDisplayMedia.ts";
import { getTemplateEditorialContent } from "../lib/config/templateEditorialContent.ts";
import { getDemoDurationSeconds } from "../lib/config/demoVideoMetadata.ts";
import { buildTemplateStructuredData, serializeJsonLd } from "../lib/seo/templateStructuredData.ts";

const siteUrl = "https://faceontrend.com";
const templatesWithoutDemos = new Set(["heaven-hug-ai", "kung-fu-turkey-ai"]);

test("all public templates describe their visible video, breadcrumbs and exact FAQ text", () => {
  for (const entry of templateCatalog) {
    const template = resolveTemplateDisplayMedia(entry);
    const editorialContent = getTemplateEditorialContent(template.slug)!;
    const src = template.demoVideoUrl ?? template.previewVideoUrl;
    const seconds = getDemoDurationSeconds(src);
    const nodes = buildTemplateStructuredData({ template, editorialContent, siteUrl, demoDurationSeconds: seconds });
    const [breadcrumbs] = nodes;
    assert.ok("itemListElement" in breadcrumbs);
    assert.deepEqual(breadcrumbs.itemListElement.map(item => item.position), [1, 2, 3]);
    assert.equal(breadcrumbs.itemListElement[2].item, `${siteUrl}/templates/${template.slug}`);
    const video = nodes.find(node => "contentUrl" in node);
    if (src) {
      assert.ok(seconds && video && template.posterUrl, template.slug);
      assert.equal(nodes.length, 3, template.slug);
      assert.equal(video.name, template.pageTitle);
      assert.equal(video.description, template.heroDescription ?? template.seoDescription);
      assert.equal(video.thumbnailUrl, new URL(template.posterUrl, siteUrl).href);
      assert.equal(video.contentUrl, new URL(src, siteUrl).href);
      assert.equal(video.uploadDate, template.publishedAt);
      assert.equal(video.duration, `PT${seconds}S`);
    } else {
      assert.ok(templatesWithoutDemos.has(template.slug), template.slug);
      assert.equal(video, undefined);
      assert.equal(nodes.length, 2, template.slug);
    }
    const faq = nodes.find(node => "mainEntity" in node);
    assert.ok(faq, template.slug);
    assert.deepEqual(faq.mainEntity.map(item => ({ question: item.name, answer: item.acceptedAnswer.text })), editorialContent.faqs);
    assert.deepEqual(JSON.parse(serializeJsonLd(nodes)), nodes);
  }
});

test("demo durations use measured video length rather than generated output settings", () => {
  assert.equal(getDemoDurationSeconds("/api/show/halloween-keeponsteppin.mp4"), 12.028);
  assert.equal(getDemoDurationSeconds("/api/show/JisooAddictedDance.mp4"), 14.92);
  assert.equal(getDemoDurationSeconds("/api/show/epicmountain2027.mp4"), 4);
  assert.equal(getDemoDurationSeconds("/api/show/ChipmunksDance.mp4"), 10);
  assert.equal(getDemoDurationSeconds("/not-a-verified-demo.mp4"), undefined);
});

test("JSON-LD escaping prevents script termination without changing FAQ text", () => {
  const original = { answer: '</script><script>alert("example")</script> & text' };
  const serialized = serializeJsonLd(original);
  assert.equal(serialized.includes("</script>"), false);
  assert.deepEqual(JSON.parse(serialized), original);
});
