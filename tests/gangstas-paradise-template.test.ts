import test from 'node:test';
import assert from 'node:assert/strict';
import {getTemplate} from '../lib/config/templates.ts';
import {nanoApiPromptForTemplate,buildNanoApiRequestBody} from '../lib/providers/nanoapiRequest.ts';
import {getTemplateGenerationCredits} from '../lib/config/pricing.ts';
import {requireOneTimeTemplate} from '../lib/one-time/validation.ts';
test('Gangstas Paradise uses photo-defined leads and environment with a matching fictional choir near 24 seconds',()=>{
 const t=getTemplate('gangstas-paradise-ai')!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,2);
 assert.equal(t.wan3ReferenceByDuration[30],"Gangsta'sParadiseAI/GangstasParadiseAIreference16x9.mp4");
 for(const slots of [[1],[1,2]]){
  const p=nanoApiPromptForTemplate(t,slots)!;
  assert.match(p,/choir section starting around 00:24/);assert.match(p,/visible environment, outfit and character-context cues/);
  assert.match(p,/No source-video characters may appear/);assert.match(p,/protective coveralls or hazmat suits/);
  assert.match(p,slots.length===1?/Do not add a second featured lead/:/sing together or alternate short phrases/);
  assert.match(p,/not repeated copies of uploaded leads/);
  assert.equal(buildNanoApiRequestBody({imageUrls:slots.map(i=>`https://example.com/${i}.jpg`),videoUrl:'https://example.com/ref.mp4',resolution:'720P',prompt:p,minImages:1,maxImages:2}).prompt,p);
 }
 for(const slots of [[],[2],[1,3],[1,1],[1,2,3]])assert.throws(()=>nanoApiPromptForTemplate(t,slots));
 for(const [r,c] of [['480P',200],['720P',500],['1080P',1400]] as const){assert.equal(getTemplateGenerationCredits(t.id,30,r),c);assert.equal(requireOneTimeTemplate(t.id,30,r,'16:9').id,t.id);}
});
