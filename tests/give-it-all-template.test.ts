import test from 'node:test';
import assert from 'node:assert/strict';
import {getTemplate} from '../lib/config/templates.ts';
import {nanoApiPromptForTemplate} from '../lib/providers/nanoapiRequest.ts';
import {getTemplateGenerationCredits} from '../lib/config/pricing.ts';
import {requireOneTimeTemplate,validateGuestFiles} from '../lib/one-time/validation.ts';
test('Give It All maps each duration to its own reference and quote while keeping the photo as the lead with new extras',()=>{
 const t=getTemplate('bigxthaplug-give-it-all-ai')!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);
 const p=nanoApiPromptForTemplate(t,[1])!;assert.match(p,/foreground lead singer/);assert.match(p,/not a background spectator/);assert.match(p,/NEW fictional character/);assert.match(p,/No person or recognizable character from the reference/);assert.match(p,/Do not repeat|do not repeat/);
 for(const [duration,prices] of [[10,[67,167,467]],[20,[133,333,933]],[30,[200,500,1400]]] as const){
  assert.equal(t.wan3ReferenceByDuration[duration],`giveitall/giveitallreference${duration===30?'':duration+'s'}.mp4`);
  for(const [i,resolution] of (['480P','720P','1080P'] as const).entries()){assert.equal(getTemplateGenerationCredits(t.id,duration,resolution),prices[i]);assert.equal(requireOneTimeTemplate(t.id,duration,resolution,'16:9').id,t.id);}
 }
 assert.equal(getTemplateGenerationCredits(t.id,15,'720P'),null);
 assert.throws(()=>requireOneTimeTemplate(t.id,20,'720P','9:16'));
 assert.throws(()=>validateGuestFiles([{size:10},{size:10}],1,1,true));
});
