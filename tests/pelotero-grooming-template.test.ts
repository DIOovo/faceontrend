import test from 'node:test';
import assert from 'node:assert/strict';
import {getTemplate} from '../lib/config/templates.ts';
import {nanoApiPromptForTemplate} from '../lib/providers/nanoapiRequest.ts';
import {getTemplateGenerationCredits} from '../lib/config/pricing.ts';
import {requireOneTimeTemplate,validateGuestFiles} from '../lib/one-time/validation.ts';
for(const [id,duration,ref,cost] of [
 ['la-mujer-del-pelotero-ai',11,'LaMujerdelPelotero/LaMujerdelPeloteroreference.mp4',[73,183,513]],
 ['dog-grooming-time-ai',10,'DogGroomingTime/DogGroomingTimereference.mp4',[67,167,467]],
] as const){
 test(`${id} uses one uploaded subject and consistent Credits and One-Time quotes`,()=>{
  const t=getTemplate(id)!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);assert.equal(t.wan3ReferenceByDuration[duration],ref);
  const p=nanoApiPromptForTemplate(t,[1])!;assert.match(p,/@Image1/);assert.match(p,/species and anatomy|own anatomy/);
  if(id==='dog-grooming-time-ai'){assert.match(p,/new fictional adult AI characters/);assert.match(p,/animal on the table throughout, never a groomer/);assert.match(p,/without kicks, bites, injury/);}
  else {assert.match(p,/only dancer/);assert.match(p,/baseball-bat-style arm swing/);}
  assert.throws(()=>validateGuestFiles([{size:100},{size:100}],1,1,true));
  for(const [i,r] of (['480P','720P','1080P'] as const).entries()){assert.equal(getTemplateGenerationCredits(id,duration,r),cost[i]);assert.equal(requireOneTimeTemplate(id,duration,r,'9:16').id,id);}
 });
}
