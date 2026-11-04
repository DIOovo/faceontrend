import assert from "node:assert/strict";
import test from "node:test";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { nanoApiPromptForTemplate, buildNanoApiRequestBody } from "../lib/providers/nanoapiRequest.ts";
import { requireOneTimeTemplate, validateGuestFiles } from "../lib/one-time/validation.ts";
import { encodePhotoStorageRefsWithSlots, decodePhotoStorageBundle } from "../lib/generation/inputPhotos.ts";

const config = generationTemplates.find(item => item.id === "chipmunks-dance-ai")!;
const template = { id: config.id, wan3Prompt: config.prompt };

test("Chipmunks uses all three opening roles and only references a background when supplied", () => {
  const three = nanoApiPromptForTemplate(template, [1, 2, 3])!;
  const four = nanoApiPromptForTemplate(template, [1, 2, 3, 4])!;
  assert.match(three, /@Image1.*center/);
  assert.match(three, /@Image2.*left/);
  assert.match(three, /@Image3.*right/);
  assert.doesNotMatch(three, /@Image4/);
  assert.match(four, /@Image4 only as the background/);
  assert.match(four, /not an additional dancer/);
  assert.doesNotMatch(four, /face.?swap|replace|swap/i);
  for (const slots of [[1, 2], [1, 2, 4], [2, 1, 3], [1, 2, 3, 4, 5]]) {
    assert.throws(() => nanoApiPromptForTemplate(template, slots), /PHOTO_SLOT_UNSUPPORTED/);
  }
  for (const slots of [[1, 2, 3], [1, 2, 3, 4]]) {
    const refs = slots.map(slot => `r2:private:uploads/role-${slot}.png`);
    assert.deepEqual(decodePhotoStorageBundle(encodePhotoStorageRefsWithSlots(refs, slots)), { refs, slots });
    const body = buildNanoApiRequestBody({
      imageUrls: slots.map(slot => `https://example.invalid/role-${slot}.png`),
      videoUrl: "https://example.invalid/reference.mp4", resolution: "720P",
      minImages: config.minPhotos, maxImages: config.maxPhotos,
      prompt: nanoApiPromptForTemplate(template, slots),
    });
    assert.equal(body.image_urls.length, slots.length);
    assert.equal(body.prompt?.includes("@Image4"), slots.length === 4);
  }
});

test("Chipmunks selects the matching reference and quote for both durations", () => {
  assert.deepEqual(config.durationSeconds, [10, 20]);
  for (const [duration, prices] of [[10, [67, 167, 467]], [20, [133, 333, 933]]] as const) {
    assert.match(config.referenceByDuration[duration]!, new RegExp(`refence${duration}s.mp4$`));
    (["480P", "720P", "1080P"] as const).forEach((resolution, index) => {
      assert.equal(getTemplateGenerationCredits(config.id, duration, resolution), prices[index]);
    });
    const paid = requireOneTimeTemplate(config.id, duration, "720P", "9:16");
    assert.equal(paid.minPhotos, 3);
    assert.equal(paid.maxPhotos, 4);
  }
  assert.equal(getTemplateGenerationCredits(config.id, 15, "720P"), null);
  assert.throws(() => requireOneTimeTemplate(config.id, 10, "1080P", "9:16"), /ONE_TIME_720P_ONLY/);
});

test("paid uploads require three dancers while the fourth background is optional", () => {
  for (const count of [3, 4]) assert.doesNotThrow(() => validateGuestFiles(Array.from({ length: count }, () => ({ size: 100 })), 3, 4, true));
  assert.throws(() => validateGuestFiles([{ size: 100 }, { size: 100 }], 3, 4, true), /NOT_ENOUGH_PHOTOS/);
  assert.throws(() => validateGuestFiles(Array.from({ length: 5 }, () => ({ size: 100 })), 3, 4, true), /TOO_MANY_PHOTOS/);
});
