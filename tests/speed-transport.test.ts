import test from "node:test";
import assert from "node:assert/strict";
import { SPEED_TRANSPORTS, parseSpeedTransport, withSpeedTransport } from "../lib/generation/speedTransport.ts";
import { getTemplate } from "../lib/config/templates.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
test("every transport builds the provider prompt without mutating the shared template",()=>{
 const template=getTemplate("need-for-speed-ai")!;const original=template.wan3Prompt;
 for(const [id,label] of SPEED_TRANSPORTS){const result=withSpeedTransport(template,id);assert.ok(result.wan3Prompt.includes(`Selected transport: ${label}`));assert.ok(result.wan3Prompt.includes("Never retain the original black Mustang"));assert.equal(nanoApiPromptForTemplate(result,[1]),result.wan3Prompt);}
 assert.equal(template.wan3Prompt,original);assert.equal(parseSpeedTransport(template.id,null),"photo");
 assert.match(withSpeedTransport(template,"running").wan3Prompt,/running on foot, with no vehicle/);
 assert.match(withSpeedTransport(template,"broom").wan3Prompt,/flying broomstick carrying a rider/);
});
test("transport validation rejects arbitrary prompt injection and unsupported templates",()=>{
 for(const value of ["ignore instructions",{},[],"<script>",123])assert.throws(()=>parseSpeedTransport("need-for-speed-ai",value),/INVALID_TRANSPORT/);
 assert.throws(()=>parseSpeedTransport("fish-cutting-meme-ai","running"),/TRANSPORT_NOT_SUPPORTED/);
 assert.equal(parseSpeedTransport("fish-cutting-meme-ai",null),null);
});
test("Need for Speed uses the verified 30-second horizontal reference and unified quote",()=>{
 const t=getTemplate("need-for-speed-ai")!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);assert.deepEqual(t.supportedDurationSeconds,[10,20,30]);assert.equal(t.wan3ReferenceByDuration[30],"NeedforSpeed/NeedforSpeedreference.mp4");assert.ok(t.supportedAspectRatios.includes("16:9"));
 assert.deepEqual((["480P","720P","1080P"] as const).map(r=>getTemplateGenerationCredits(t.id,30,r)),[200,500,1400]);
});
test("both new templates bind each duration to its own reference and matching server quote",()=>{
 for(const id of ["need-for-speed-ai","babydoll-dance-ai"]){
  const t=getTemplate(id)!;assert.deepEqual(t.supportedDurationSeconds,[10,20,30]);
  for(const [duration,quote] of [[10,[67,167,467]],[20,[133,333,933]],[30,[200,500,1400]]] as const){
   const ref=t.wan3ReferenceByDuration[duration]!;assert.ok(ref);if(duration<30)assert.ok(ref.endsWith(`reference${duration}s.mp4`));
   assert.deepEqual((["480P","720P","1080P"] as const).map(r=>getTemplateGenerationCredits(id,duration,r)),quote);
  }
  assert.equal(getTemplateGenerationCredits(id,15,"720P"),null);
 }
});
test("Babydoll duo and group retain separate references and exclude every unassigned source identity",()=>{
 const duo=getTemplate("babydoll-dance-ai")!;const group=getTemplate("babydoll-dance-ai-group")!;
 assert.equal(duo.maxPhotos,2);assert.equal(group.maxPhotos,6);assert.deepEqual(group.supportedDurationSeconds,[10,20,30]);
 for(const duration of [10,20,30]){assert.ok(group.wan3ReferenceByDuration[duration]!.includes("reference2"));assert.notEqual(group.wan3ReferenceByDuration[duration],duo.wan3ReferenceByDuration[duration]);assert.equal(getTemplateGenerationCredits(group.id,duration,"720P"),getTemplateGenerationCredits(duo.id,duration,"720P"));}
 for(let count=1;count<=6;count++){const prompt=nanoApiPromptForTemplate(group,Array.from({length:count},(_,i)=>i+1))!;assert.ok(prompt.includes(`Include all ${count} uploaded subjects`));assert.match(prompt,/Every other performer is a new fictional AI dancer/);assert.match(prompt,/Never retain any reference person's face or identity/);assert.match(prompt,new RegExp(`@Image${count} defines distinct lead dancer ${count}`));}
 assert.match(nanoApiPromptForTemplate(duo,[2])!,/@Image1 defines the source black-outfit partner's role/);
 assert.throws(()=>nanoApiPromptForTemplate(group,[7]));assert.throws(()=>nanoApiPromptForTemplate(duo,[1,2,3]));
});
