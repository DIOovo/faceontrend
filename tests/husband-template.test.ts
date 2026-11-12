import test from 'node:test';
import assert from 'node:assert/strict';
import {getTemplate} from '../lib/config/templates.ts';
import {nanoApiPromptForTemplate} from '../lib/providers/nanoapiRequest.ts';
import {encodePhotoStorageRefsWithSlots,decodePhotoStorageBundle} from '../lib/generation/inputPhotos.ts';
import {getTemplateGenerationCredits} from '../lib/config/pricing.ts';
import {requireOneTimeTemplate,validateGuestFiles} from '../lib/one-time/validation.ts';
test('Husband sparse roles preserve image ordering, including salesman alone and all six roles',()=>{
 const t=getTemplate('husband-emporium-ai')!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,6);
 for(const slots of [[6],[2,5],[1,2,3,4,5,6]]){
  const refs=slots.map(i=>`mock:photo-${i}`);assert.deepEqual(decodePhotoStorageBundle(encodePhotoStorageRefsWithSlots(refs,slots)),{refs,slots});
  const p=nanoApiPromptForTemplate(t,slots)!;
  assert.match(p,new RegExp(`@Image${slots.length} defines only the ${slots.at(-1)===6?'male salesman':'man in the white suit'}`));
  assert.ok(p.length<5000);
 }
 const p=nanoApiPromptForTemplate(t,[6])!;assert.match(p,/@Image1 defines only the male salesman/);assert.match(p,/shopper in the red dress is a new fictional/);
 for(const slots of [[],[0],[7],[6,6],[6,1]])assert.throws(()=>nanoApiPromptForTemplate(t,slots));
 assert.throws(()=>encodePhotoStorageRefsWithSlots(['mock:a'],[7]));
 assert.throws(()=>validateGuestFiles([],1,6,true));
 for(const [r,c] of [['480P',147],['720P',367],['1080P',1027]] as const){assert.equal(getTemplateGenerationCredits(t.id,22,r),c);assert.equal(requireOneTimeTemplate(t.id,22,r,'16:9').id,t.id);}
});
