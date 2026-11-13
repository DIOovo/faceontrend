import test from 'node:test';
import assert from 'node:assert/strict';
import {getTemplate} from '../lib/config/templates.ts';
import {nanoApiPromptForTemplate} from '../lib/providers/nanoapiRequest.ts';
import {getTemplateGenerationCredits} from '../lib/config/pricing.ts';
import {requireOneTimeTemplate,validateGuestFiles} from '../lib/one-time/validation.ts';
test('Misanthropy uses one uploaded identity, the supplied side-eye and the shared eight-second tier',()=>{
 const t=getTemplate('misanthropy-meme-ai')!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);
 assert.equal(t.wan3ReferenceByDuration[8],'MisanthropyMemer/MisanthropyMemereference9x16.mp4');
 const p=nanoApiPromptForTemplate(t,[1])!;assert.match(p,/subject from @Image1/);assert.match(p,/left-right side-eye/);assert.match(p,/Do not inherit the source girl's identity/);assert.match(p,/pets, animals/);
 assert.throws(()=>validateGuestFiles([{size:100},{size:100}],1,1,true));
 for(const [r,c] of [['480P',53],['720P',133],['1080P',373]] as const){assert.equal(getTemplateGenerationCredits(t.id,8,r),c);assert.equal(requireOneTimeTemplate(t.id,8,r,'9:16').id,t.id);}
 assert.equal(getTemplateGenerationCredits(t.id,15,'720P'),null);
});
