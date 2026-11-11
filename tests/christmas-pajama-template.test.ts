import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate, validateGuestFiles } from "../lib/one-time/validation.ts";

test("Christmas Pajama keeps two dancers, adds pajamas and uses the measured fifteen-second reference",()=>{
 const t=getTemplate("christmas-pajama-dance-ai")!;
 assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
 assert.equal(t.wan3ReferenceByDuration[15],"ChristmasPajamaDance/ChristmasPajamaDanceshowreference.mp4");
 const p=nanoApiPromptForTemplate(t,[1,2])!;
 assert.match(p,/@Image1 is the dancer on the viewer's left/);assert.match(p,/@Image2 is the dancer on the viewer's right/);
 assert.match(p,/Dress both subjects in matching festive pajamas/);
 assert.throws(()=>validateGuestFiles([{size:100}],2,2,true),/NOT_ENOUGH_PHOTOS/);
 for(const [resolution,credits] of [["480P",100],["720P",250],["1080P",700]] as const){
  assert.equal(getTemplateGenerationCredits(t.id,15,resolution),credits);
  assert.equal(requireOneTimeTemplate(t.id,15,resolution,"9:16").id,t.id);
 }
 assert.equal(getTemplateGenerationCredits(t.id,14,"720P"),null);
 assert.throws(()=>requireOneTimeTemplate(t.id,15,"720P","16:9"),/TEMPLATE_NOT_READY/);
});
