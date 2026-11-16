import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { showDisplayUrl } from "../lib/config/showDisplayUrl.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
test("Pretend Drive retains the 15-second source and invisible-car effect with one uploaded subject",()=>{
 const t=getTemplate("pretend-drive-ai")!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);assert.deepEqual(t.supportedDurationSeconds,[15]);assert.equal(t.wan3ReferenceByDuration[15],"PretendDrive/PretendDrivereference.mp4");
 const prompt=nanoApiPromptForTemplate(t,[1])!;assert.match(prompt,/There is no visible car/);assert.match(prompt,/Never retain the source performer/);assert.match(prompt,/species and natural anatomy/);
 assert.deepEqual((["480P","720P","1080P"] as const).map(r=>getTemplateGenerationCredits(t.id,15,r)),[100,250,700]);assert.equal(requireOneTimeTemplate(t.id,15,"720P","16:9").maxPhotos,1);
 for(const n of [1,2,3])assert.equal(showDisplayUrl(`PretendDriveshow${n}.mp4`),`/demos/pretend-drive-${n}.mp4`);
});
