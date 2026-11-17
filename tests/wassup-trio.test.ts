import test from 'node:test';import assert from 'node:assert/strict';
import { getTemplate } from '../lib/config/video.ts';
import { nanoApiPromptForTemplate } from '../lib/providers/nanoapiRequest.ts';
import { getTemplateGenerationCredits } from '../lib/config/pricing.ts';
import { generationTemplates } from '../lib/config/generationTemplates.ts';
const id='wassup-in-a-minute-ai-v5';
test('outdoor trio has its own photo counts, reference, aspect, duration and quotes',()=>{
 const t=getTemplate(id)!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,3);assert.deepEqual(t.aspectRatios,['9:16']);assert.deepEqual(t.durationSeconds,[15]);assert.match(t.referenceByDuration[15]!,/reference5.mp4$/);
 assert.deepEqual((['480P','720P','1080P'] as const).map(r=>getTemplateGenerationCredits(id,15,r)),[100,250,700]);
 const v=generationTemplates.find(t=>t.id==='wassup-in-a-minute-ai')!.referenceVersions!.find(v => v.id === id)!;assert.equal(v.examples?.length,3);
});
test('sparse uploads retain exact Left Center Right mapping and exclude empty roles and source identities',()=>{
 const t=getTemplate(id)!;
 for(const slots of [[1],[2],[3],[1,3],[2,3],[1,2,3]]){
 const prompt=nanoApiPromptForTemplate({id,wan3Prompt:t.prompt},slots)!;
 const roles=['viewer-left dancer','center dancer','viewer-right dancer'];
 slots.forEach((s,i)=>assert.ok(prompt.includes(`@Image${i+1} is the ${roles[s-1]}`)));
 roles.forEach((role,i)=>{if(!slots.includes(i+1))assert.ok(prompt.includes(`The ${role} is absent`));});
 assert.ok(prompt.includes(`Show exactly ${slots.length} uploaded subject(s)`));assert.match(prompt,/Never show or retain any person/);
 }
 for(const slots of [[],[0],[4],[1,1]])assert.throws(()=>nanoApiPromptForTemplate({id,wan3Prompt:t.prompt},slots));
});
test('Jingle Bell sparse roles use uploaded identities and new fictional dancers only',()=>{
 const id='jingle-bell-brazil-dance-ai',t=getTemplate(id)!;
 assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,3);assert.deepEqual(t.durationSeconds,[15]);
 for(const slots of [[1],[2],[3],[1,3],[2,3],[1,2,3]]){
  const p=nanoApiPromptForTemplate({id,wan3Prompt:t.prompt},slots)!;
  const roles=['viewer-left dancer','center dancer','viewer-right dancer'];
  slots.forEach((slot,i)=>assert.ok(p.includes(`@Image${i+1} is only the ${roles[slot-1]}`)));
  roles.forEach((role,i)=>{if(!slots.includes(i+1))assert.ok(p.includes(`The ${role} is a new fictional AI dancer`));});
  assert.match(p,/Never retain a reference-video person/);
 }
 for(const slots of [[],[4],[1,1]])assert.throws(()=>nanoApiPromptForTemplate({id,wan3Prompt:t.prompt},slots));
});
