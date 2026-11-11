import test from "node:test";
import assert from "node:assert/strict";
import {getTemplate} from "../lib/config/templates.ts";
import {nanoApiPromptForTemplate} from "../lib/providers/nanoapiRequest.ts";
import {getTemplateGenerationCredits} from "../lib/config/pricing.ts";
import {requireOneTimeTemplate,validateGuestFiles} from "../lib/one-time/validation.ts";

test("Red Carpet binds both the arriving star and every fan portrait to the one uploaded person or pet",()=>{
 const t=getTemplate("celebrity-red-carpet-ai")!;
 assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);
 assert.equal(t.wan3ReferenceByDuration[10],"dogCelebrityRedCarpet/dogCelebrityRedCarpetshowreference.mp4");
 const p=nanoApiPromptForTemplate(t,[1])!;
 assert.match(p,/subject from @Image1 exiting the car/);
 assert.match(p,/may depict a person or a pet/);
 assert.match(p,/Every printed portrait/);
 assert.match(p,/exact same uploaded star/);
 assert.match(p,/not additional living copies/);
 assert.match(p,/Do not retain the original reference dog's identity/);
 assert.throws(()=>validateGuestFiles([{size:100},{size:100}],1,1,true),/TOO_MANY_PHOTOS/);
 for(const [r,c] of [["480P",67],["720P",167],["1080P",467]] as const){assert.equal(getTemplateGenerationCredits(t.id,10,r),c);assert.equal(requireOneTimeTemplate(t.id,10,r,"9:16").id,t.id);}
 assert.equal(getTemplateGenerationCredits(t.id,15,"720P"),null);
});
