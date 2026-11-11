import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate, validateGuestFiles } from "../lib/one-time/validation.ts";

test("Dog Pool Party takes one main pet and generates background extras using the measured reference",()=>{
 const t=getTemplate("dancing-dog-pool-party-ai")!;
 assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);
 assert.equal(t.wan3ReferenceByDuration[13],"DogPoolParty/DogPoolPartyreference.mp4");
 const p=nanoApiPromptForTemplate(t,[1])!;
 assert.match(p,/@Image1 as the single main dancer/);
 assert.match(p,/own recognizable breed, species/);
 assert.match(p,/new fictional AI extras/);
 assert.throws(()=>validateGuestFiles([{size:100},{size:100}],1,1,true),/TOO_MANY_PHOTOS/);
 for(const [resolution,credits] of [["480P",87],["720P",217],["1080P",607]] as const){
  assert.equal(getTemplateGenerationCredits(t.id,13,resolution),credits);
  assert.equal(requireOneTimeTemplate(t.id,13,resolution,"9:16").id,t.id);
 }
 assert.equal(getTemplateGenerationCredits(t.id,15,"720P"),null);
 assert.throws(()=>requireOneTimeTemplate(t.id,13,"720P","16:9"),/TEMPLATE_NOT_READY/);
});
