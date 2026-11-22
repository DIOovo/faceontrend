import test from "node:test";
import assert from "node:assert/strict";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { getRelatedTemplates } from "../lib/config/relatedTemplates.ts";
import { splitTemplateMentions } from "../lib/seo/templateMentions.ts";
import { getTemplateEditorialContent } from "../lib/config/templateEditorialContent.ts";

test("related links are contiguous within their collection", () => {
  for (const template of templateCatalog) {
    const group = templateCatalog.filter(item => item.collection === template.collection);
    const index = group.findIndex(item => item.slug === template.slug);
    const related = getRelatedTemplates(template.slug);
    assert.equal(related.length, Math.min(5, group.length - 1), template.slug);
    const positions = [index, ...related.map(item => group.indexOf(item))].sort((a, b) => a - b);
    assert.equal(positions.at(-1)! - positions[0], related.length, template.slug);
    assert.equal(new Set(related.map(item => item.slug)).size, related.length);
    assert.ok(related.every(item => item.collection === template.collection && item.slug !== template.slug));
  }
  assert.deepEqual(getRelatedTemplates("unknown-template"), []);
  const cinematic = templateCatalog.find(item => item.collection === "Cinematic")!;
  assert.equal(getRelatedTemplates(cinematic.slug).length, 5);
  assert.ok(new Set(templateCatalog.map(item => getRelatedTemplates(item.slug).map(peer => peer.slug).join(","))).size > 5);
});

test("recommendations stay near the first, middle and last item without wrapping", () => {
  assert.deepEqual(getRelatedTemplates("damon-salvatore-ai").map(item => item.slug), ["bad-times-ai", "end-of-watch-ai", "flamingo-float-ai", "2027-new-year-ai-trend", "i-love-the-smiths-ai"]);
  assert.deepEqual(getRelatedTemplates("toc-toc-dance-ai").map(item => item.slug), ["wassup-in-a-minute-ai", "burning-bridges-ai", "dame-hombro-ai", "hop-hop-hop-ai", "58th-floor-ai"]);
  assert.deepEqual(getRelatedTemplates("bandit-juice-wrld-ai").map(item => item.slug), ["skibidi-babidi-boo-freestyle-ai", "jingle-bell-brazil-dance-ai", "dancing-with-santa-ai", "babydoll-dance-ai", "bigxthaplug-give-it-all-ai"]);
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
