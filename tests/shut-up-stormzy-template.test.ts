import assert from "node:assert/strict";
import test from "node:test";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
import { getDemoDurationSeconds } from "../lib/config/demoVideoMetadata.ts";
import { getRelatedTemplates } from "../lib/config/relatedTemplates.ts";
import { templateEditorialContent } from "../lib/config/templateEditorialContent.ts";

test("Shut Up uses one foreground lead, fictional crowd and the verified 26-second reference", () => {
  const entry = generationTemplates.find(item => item.id === "shut-up-stormzy-ai")!;
  const template = getTemplate(entry.id)!;
  assert.equal(entry.provider, "nanoapi");
  assert.equal(entry.minPhotos, 1); assert.equal(entry.maxPhotos, 1);
  assert.deepEqual(entry.durationSeconds, [26]);
  assert.equal(entry.referenceByDuration[26], "shutup/shutupshowreference.mp4");
  assert.equal(entry.display.showFile, "shutupshow1.mp4");
  assert.match(nanoApiPromptForTemplate(template,[1])!, /new fictional background extras/);
  assert.match(nanoApiPromptForTemplate(template,[1])!, /single foreground lead/);
  assert.equal(getDemoDurationSeconds("/api/show/shutupshow1.mp4"),9.792);
  for (const [resolution, price] of [["480P",173],["720P",433],["1080P",1213]] as const) {
    assert.equal(getTemplateGenerationCredits(entry.id,26,resolution),price);
    assert.equal(getTemplateGenerationCredits(entry.id,10,resolution),null);
    assert.equal(requireOneTimeTemplate(entry.id,26,resolution,"9:16").id,entry.id);
  }
  assert.throws(()=>requireOneTimeTemplate(entry.id,10,"720P","9:16"),/TEMPLATE_NOT_READY/);
  assert.ok(getRelatedTemplates(entry.id).every(item=>item.collection==="Dance & music" && item.slug!==entry.id));
  assert.equal(templateEditorialContent[entry.id].faqs.length,8);
  assert.match(templateEditorialContent[entry.id].faqs[0].answer,/first website/);
});
