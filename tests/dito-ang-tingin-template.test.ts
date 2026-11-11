import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";

test("Dito Ang Tingin keeps two photo roles and the verified fourteen-second reference",()=>{
 const t=getTemplate("dito-ang-tingin-ai")!;
 assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
 assert.equal(t.wan3ReferenceByDuration[14],"DitoAngTinginshow/DitoAngTinginreference.mp4");
 assert.match(nanoApiPromptForTemplate(t,[1,2])!,/@Image1 as the seated foreground lead/);
 assert.match(nanoApiPromptForTemplate(t,[1,2])!,/@Image2 as the partner behind/);
 for(const [resolution,credits] of [["480P",93],["720P",233],["1080P",653]] as const){
  assert.equal(getTemplateGenerationCredits(t.id,14,resolution),credits);
  assert.equal(requireOneTimeTemplate(t.id,14,resolution,"9:16").id,t.id);
 }
 assert.equal(getTemplateGenerationCredits(t.id,15,"720P"),null);
 assert.throws(()=>requireOneTimeTemplate(t.id,14,"720P","16:9"),/TEMPLATE_NOT_READY/);
});
