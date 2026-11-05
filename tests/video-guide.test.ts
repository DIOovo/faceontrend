import test from "node:test";
import assert from "node:assert/strict";
import { VIDEO_GUIDE_FAQS } from "../lib/config/videoGuide.ts";
import { buildFaqPage } from "../lib/seo/faqStructuredData.ts";
import { buildTemplateStructuredData, serializeJsonLd } from "../lib/seo/templateStructuredData.ts";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { getTemplateEditorialContent } from "../lib/config/templateEditorialContent.ts";
import { resolveTemplateDisplayMedia } from "../lib/config/templateDisplayMedia.ts";

test("guide FAQPage uses exactly the eight displayed question and answer records", () => {
  assert.equal(VIDEO_GUIDE_FAQS.length, 8);
  assert.equal(new Set(VIDEO_GUIDE_FAQS.map(faq => faq.question)).size, 8);
  const faq = buildFaqPage(VIDEO_GUIDE_FAQS)!;
  assert.equal(faq["@type"], "FAQPage");
  assert.deepEqual(faq.mainEntity.map(item => ({ question: item.name, answer: item.acceptedAnswer.text })), VIDEO_GUIDE_FAQS);
  assert.deepEqual(JSON.parse(serializeJsonLd(faq)), faq);
});

test("the shared FAQ builder preserves every template's existing schema", () => {
  for (const template of templateCatalog) {
    const editorialContent = getTemplateEditorialContent(template.slug)!;
    const nodes = buildTemplateStructuredData({ template: resolveTemplateDisplayMedia(template), editorialContent, siteUrl: "https://faceontrend.com" });
    assert.deepEqual(nodes.find(item => item["@type"] === "FAQPage"), buildFaqPage(editorialContent.faqs));
  }
  assert.equal(buildFaqPage([]), undefined);
});
