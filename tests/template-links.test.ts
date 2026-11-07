import test from "node:test";
import assert from "node:assert/strict";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { getRelatedTemplates } from "../lib/config/relatedTemplates.ts";
import { splitTemplateMentions } from "../lib/seo/templateMentions.ts";
import { getTemplateEditorialContent } from "../lib/config/templateEditorialContent.ts";

const groups = [
  ["halloween-dance-ai", "jisoo-addicted-dance-ai", "bad-times-ai", "dime-dime-baby-ai", "chipmunks-dance-ai", "hop-hop-hop-ai", "toc-toc-dance-ai", "wassup-in-a-minute-ai", "burning-bridges-ai", "dame-hombro-ai", "tiny-desk-ai"],
  ["ai-arrest-ai", "bulin-47-ai", "closing-door-prank-ai", "my-ride-is-here-ai", "epic-dunk-ai"],
  ["damon-salvatore-ai", "end-of-watch-ai", "58th-floor-ai"],
  ["first-time-at-a-fancy-restaurant-ai", "first-time-in-a-fancy-cafe-ai", "window-peeper-ai", "jme-ai-video", "money-flex-ai", "millionaire-ai", "coffee-making-ai", "flamingo-float-ai", "2027-new-year-ai-trend", "bicep-heart-ai"],
];

test("related links use five distinct public destinations, prioritizing four topic peers", () => {
  const publicSlugs = new Set(templateCatalog.map(item => item.slug));
  for (const template of templateCatalog) {
    const related = getRelatedTemplates(template.slug).map(item => item.slug);
    assert.equal(related.length, 5, template.slug);
    assert.equal(new Set(related).size, related.length);
    assert.ok(!related.includes(template.slug));
    assert.ok(related.every(slug => publicSlugs.has(slug)));
    const group = groups.find(items => items.includes(template.slug))!;
    assert.equal(related.filter(slug => group.includes(slug)).length, Math.min(group.length - 1, 4));
  }
  assert.deepEqual(getRelatedTemplates("unknown-template"), []);
});

test("every template can reach every other template through related links alone", () => {
  for (const template of templateCatalog) {
    const reached = new Set([template.slug]);
    const pending = [template.slug];
    while (pending.length) {
      for (const next of getRelatedTemplates(pending.shift()!)) {
        if (!reached.has(next.slug)) { reached.add(next.slug); pending.push(next.slug); }
      }
    }
    assert.equal(reached.size, templateCatalog.length, template.slug);
  }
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
