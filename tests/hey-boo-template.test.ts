import test from "node:test";
import assert from "node:assert/strict";
import {getTemplate} from "../lib/config/templates.ts";
import {nanoApiPromptForTemplate} from "../lib/providers/nanoapiRequest.ts";
import {getTemplateGenerationCredits} from "../lib/config/pricing.ts";
import {requireOneTimeTemplate,validateGuestFiles} from "../lib/one-time/validation.ts";
test("Hey Boo requires both foreground roles and uses the same 28-second quote for Credits and One-Time",()=>{
 const t=getTemplate("hey-boo-come-slide-with-me-ai")!;
 assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
 assert.equal(t.wan3ReferenceByDuration[28],"HeyBooComeSlideWithMe/HeyBooComeSlideWithMeshowreference.mp4");
 const prompt=nanoApiPromptForTemplate(t,[1,2])!;
 assert.match(prompt,/@Image1 for the LEFT/);assert.match(prompt,/@Image2 for the RIGHT/);
 assert.match(prompt,/Neither original foreground performer should remain/);
 assert.match(prompt,/new fictional AI dancers/);
 assert.throws(()=>validateGuestFiles([{size:100}],2,2,true));
 for(const [r,c] of [["480P",187],["720P",467],["1080P",1307]] as const){assert.equal(getTemplateGenerationCredits(t.id,28,r),c);assert.equal(requireOneTimeTemplate(t.id,28,r,"9:16").id,t.id);}
 assert.equal(getTemplateGenerationCredits(t.id,27,"720P"),null);
});
