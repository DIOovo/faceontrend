import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
test("Pimpwalk keeps the entrant and door holder in fixed roles for both purchase flows",()=>{
 const t=getTemplate("pimpwalk-entrance-ai")!;
 assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);assert.deepEqual(t.supportedDurationSeconds,[14]);
 assert.equal(t.wan3ReferenceByDuration[14],"PimpWalkEntrance/PimpWalkEntrancereference.mp4");
 const prompt=nanoApiPromptForTemplate(t,[1,2])!;assert.match(prompt,/@Image1 replaces only the entering performer/);assert.match(prompt,/@Image2 replaces only the person holding the door/);assert.match(prompt,/Never retain either source person/);
 assert.deepEqual((["480P","720P","1080P"] as const).map(r=>getTemplateGenerationCredits(t.id,14,r)),[93,233,653]);
 assert.equal(requireOneTimeTemplate(t.id,14,"720P","9:16").minPhotos,2);
 assert.equal(getTemplateGenerationCredits(t.id,15,"720P"),null);
});
