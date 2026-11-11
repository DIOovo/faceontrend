import test from "node:test";
import assert from "node:assert/strict";
import { getTemplate } from "../lib/config/templates.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";

test("Gangsta Yes and No keep two roles and independent references across Credits and One-Time", () => {
  const yes=getTemplate("aint-you-my-gangsta-b-ai")!;
  const no=getTemplate("aint-you-my-gangsta-b-ai-no")!;
  assert.equal(yes.minPhotos,2);assert.equal(no.minPhotos,2);
  assert.equal(yes.maxPhotos,2);assert.equal(no.maxPhotos,2);
  assert.match(yes.wan3ReferenceByDuration[10]!,/referenceyes\.mp4$/);
  assert.match(no.wan3ReferenceByDuration[10]!,/referenceno\.mp4$/);
  assert.match(nanoApiPromptForTemplate(yes,[1,2])!,/Follow the Yes reference/);
  assert.match(nanoApiPromptForTemplate(no,[1,2])!,/Follow the No reference/);
  assert.match(nanoApiPromptForTemplate(no,[1,2])!,/@Image1 is the foreground asker/);
  for(const [resolution,price] of [["480P",67],["720P",167],["1080P",467]] as const){
    for(const id of [yes.id,no.id]){
      assert.equal(getTemplateGenerationCredits(id,10,resolution),price);
      assert.equal(requireOneTimeTemplate(id,10,resolution,"9:16").id,id);
      assert.equal(getTemplateGenerationCredits(id,12,resolution),null);
    }
  }
});
