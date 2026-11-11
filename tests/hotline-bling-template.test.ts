import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate, validateGuestFiles } from "../lib/one-time/validation.ts";

test("Hotline Bling preserves two alternating roles and the original widescreen reference",()=>{
 const t=getTemplate("drake-hotline-bling-ai")!;
 assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
 assert.equal(t.wan3ReferenceByDuration[18],"hotlinebling/hotlineblingshowreference.mp4");
 const prompt=nanoApiPromptForTemplate(t,[1,2])!;
 assert.match(prompt,/@Image1 is the Main position/);assert.match(prompt,/@Image2 is the Supporting position/);
 assert.match(prompt,/do not force both subjects into every frame/);
 assert.throws(()=>validateGuestFiles([{size:100}],2,2,true),/NOT_ENOUGH_PHOTOS/);
 for(const [resolution,credits] of [["480P",120],["720P",300],["1080P",840]] as const){
  assert.equal(getTemplateGenerationCredits(t.id,18,resolution),credits);
  assert.equal(requireOneTimeTemplate(t.id,18,resolution,"16:9").id,t.id);
 }
 assert.equal(getTemplateGenerationCredits(t.id,15,"720P"),null);
 assert.throws(()=>requireOneTimeTemplate(t.id,18,"720P","9:16"),/TEMPLATE_NOT_READY/);
});
