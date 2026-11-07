import test from "node:test";
import assert from "node:assert/strict";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { getTemplate, videoConfigurationReady } from "../lib/config/video.ts";
import { getTemplate as materialized } from "../lib/config/templates.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { canonicalTemplateRoutes } from "../lib/config/templateRoutes.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
import { buildSeedanceRequestBody } from "../lib/providers/seedanceRequest.ts";

test("broom scenes keep their exact prompt, duration, price and prompt-only model input", () => {
  const parent = generationTemplates.find(t => t.id === "my-ride-is-here-ai")!;
  assert.equal(parent.referenceVersions?.length, 2);
  for (const [index, v] of parent.referenceVersions!.entries()) {
    const t = getTemplate(v.id)!;
    assert.equal(videoConfigurationReady(v.id), true);
    assert.equal(t.prompt, v.prompt);
    assert.equal(t.nanoApiModel, "seedance-2.5");
    assert.equal(t.generationMode, "image-scene");
    assert.deepEqual(t.durationSeconds, [index ? 12 : 6]);
    assert.deepEqual(t.referenceByDuration, {});
    assert.equal(t.minPhotos, 1); assert.equal(t.maxPhotos, 1);
    assert.equal(materialized(v.id)?.wan3Prompt, v.prompt);
    assert.deepEqual((["480P", "720P", "1080P"] as const).map(r => getTemplateGenerationCredits(v.id, v.duration, r)), index ? [80,200,560] : [40,100,280]);
    assert.equal(requireOneTimeTemplate(v.id, v.duration, "720P", "9:16").id, v.id);
    assert.throws(() => requireOneTimeTemplate(v.id, index ? 6 : 12, "720P", "9:16"));
    const body = buildSeedanceRequestBody({ imageUrls: ["https://example.com/photo.webp"], prompt:t.prompt, duration:v.duration, resolution:"720P",aspectRatio:"9:16",audio:true });
    assert.equal(body.duration, v.duration); assert.equal(body.prompt,v.prompt); assert.equal("video_url" in body,false);
    assert.match(t.prompt, /@Image1/);
    assert.match(t.prompt, index ? /0:09 to 0:12/ : /0:00 to 0:06/);
    assert.equal(canonicalTemplateRoutes.has(v.id), !index);
  }
  assert.equal(getTemplate("my-ride-is-here-ai-car-extra"),undefined);
});
