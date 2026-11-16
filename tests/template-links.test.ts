import test from "node:test";
import assert from "node:assert/strict";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { getRelatedTemplates } from "../lib/config/relatedTemplates.ts";
import { splitTemplateMentions } from "../lib/seo/templateMentions.ts";
import { getTemplateEditorialContent } from "../lib/config/templateEditorialContent.ts";

test("related links follow the catalog collection and circular display order", () => {
  for (const template of templateCatalog) {
    const group = templateCatalog.filter(item => item.collection === template.collection);
    const index = group.findIndex(item => item.slug === template.slug);
    const expected = Array.from({ length: Math.min(5, group.length - 1) }, (_, offset) => group[(index + offset + 1) % group.length].slug);
    const related = getRelatedTemplates(template.slug);
    assert.deepEqual(related.map(item => item.slug), expected, template.slug);
    assert.equal(new Set(related.map(item => item.slug)).size, related.length);
    assert.ok(related.every(item => item.collection === template.collection && item.slug !== template.slug));
  }
  assert.deepEqual(getRelatedTemplates("unknown-template"), []);
  const cinematic = templateCatalog.find(item => item.collection === "Cinematic")!;
  assert.equal(getRelatedTemplates(cinematic.slug).length, 5);
  assert.ok(new Set(templateCatalog.map(item => getRelatedTemplates(item.slug).map(peer => peer.slug).join(","))).size > 5);
});

test("the three requested recommendation examples match exactly", () => {
  assert.deepEqual(getRelatedTemplates("toc-toc-dance-ai").map(item => item.slug), ["wassup-in-a-minute-ai", "burning-bridges-ai", "dame-hombro-ai", "tiny-desk-ai", "vossi-bop-ai"]);
  assert.deepEqual(getRelatedTemplates("epic-dunk-ai").map(item => item.slug), ["fish-cutting-meme-ai", "manchester-united-locker-room-ai", "careless-whisper-car-ai", "aint-you-my-gangsta-b-ai", "husband-emporium-ai"]);
  assert.deepEqual(getRelatedTemplates("first-time-in-a-fancy-cafe-ai").map(item => item.slug), ["first-time-at-a-fancy-restaurant-ai", "money-flex-ai", "bicep-heart-ai", "closing-door-prank-ai", "my-ride-is-here-ai"]);
});

test("existing sibling mentions become canonical links without altering paragraph text", () => {
  const jisoo = getTemplateEditorialContent("jisoo-addicted-dance-ai")!;
  const text = jisoo.paragraphs.join(" ");
  const parts = splitTemplateMentions(text, "jisoo-addicted-dance-ai");
  assert.equal(parts.map(item => item.text).join(""), text);
  for (const [name, slug] of [["Bad Times", "bad-times-ai"], ["Dime Dime Baby", "dime-dime-baby-ai"], ["Halloween Dance", "halloween-dance-ai"]]) {
    assert.ok(parts.some(item => item.text === name && item.href === `/templates/${slug}`));
  }
  assert.ok(!parts.some(item => item.href === "/templates/jisoo-addicted-dance-ai"));
  const input = "Coffee Making AI, Window Peeper, and Millionaire AI";
  assert.deepEqual(splitTemplateMentions(input, "first-time-in-a-fancy-cafe-ai").filter(item => item.href).map(item => item.text), ["Coffee Making AI", "Window Peeper", "Millionaire AI"]);
  assert.ok(splitTemplateMentions("Bad TimesAI and NotMillionaire", "jisoo-addicted-dance-ai").every(item => !item.href));
});
