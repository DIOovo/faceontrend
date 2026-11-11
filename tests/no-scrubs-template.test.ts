import assert from "node:assert/strict";
import test from "node:test";
import { getTemplate } from "../lib/config/templates.ts";
import { NO_SCRUBS_PHOTO_ROLES } from "../lib/config/noScrubsPhotoRoles.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate, validateGuestFiles } from "../lib/one-time/validation.ts";

test("No Scrubs uses exactly three cast roles and the pre-padded reference",()=>{
 const t=getTemplate("no-scrubs-ai")!;
 assert.deepEqual(NO_SCRUBS_PHOTO_ROLES.map(r=>r.label),["Center","Left","Right"]);
 assert.ok(NO_SCRUBS_PHOTO_ROLES.every(r=>!r.optional));
 assert.equal(t.minPhotos,3);assert.equal(t.maxPhotos,3);
 assert.equal(t.wan3ReferenceByDuration[22],"NoScrubs/NoScrubsshowreference16x9.mp4");
 assert.match(nanoApiPromptForTemplate(t,[1,2,3])!,/@Image1 is the center lead/);
 assert.match(nanoApiPromptForTemplate(t,[1,2,3])!,/@Image2 is the performer on the viewer's left/);
 assert.match(nanoApiPromptForTemplate(t,[1,2,3])!,/@Image3 is the performer on the viewer's right/);
 assert.throws(()=>validateGuestFiles([{size:100},{size:100}],3,3,true),/NOT_ENOUGH_PHOTOS/);
 for(const [resolution,credits] of [["480P",147],["720P",367],["1080P",1027]] as const){
  assert.equal(getTemplateGenerationCredits(t.id,22,resolution),credits);
  assert.equal(requireOneTimeTemplate(t.id,22,resolution,"16:9").id,t.id);
 }
 assert.throws(()=>requireOneTimeTemplate(t.id,22,"720P","9:16"),/TEMPLATE_NOT_READY/);
 assert.equal(getTemplateGenerationCredits(t.id,15,"720P"),null);
});
