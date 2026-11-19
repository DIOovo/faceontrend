import test from "node:test";
import assert from "node:assert/strict";
import { OUTPUT_ASPECT_RATIOS } from "../lib/config/aspectRatios.ts";
import { normalizeAspectRatio, getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { getTemplate } from "../lib/config/video.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";
import { buildSeedanceRequestBody } from "../lib/providers/seedanceRequest.ts";

test("Seedance frames reach provider and one-time validation without changing pricing", () => {
  for (const templateId of ["2027-new-year-ai-trend", "my-ride-is-here-ai", "my-ride-is-here-ai-car"]) {
    const template = getTemplate(templateId)!;
    for (const ratio of OUTPUT_ASPECT_RATIOS) {
      assert.equal(normalizeAspectRatio(ratio), ratio);
      assert.ok(template.aspectRatios.includes(ratio));
      requireOneTimeTemplate(templateId, template.durationSeconds[0], "720P", ratio);
      const body = buildSeedanceRequestBody({ imageUrls: ["https://example.com/photo.png"], prompt: template.prompt, duration: template.durationSeconds[0], resolution: "720P", aspectRatio: ratio, audio: true });
      assert.equal(body.aspect_ratio, ratio);
      assert.ok(body.prompt.includes(`Format: ${ratio}`));
      assert.equal(body.duration, template.durationSeconds[0]);
      assert.equal(body.generate_audio, true);
      assert.ok((getTemplateGenerationCredits(templateId, body.duration, "720P") ?? 0) > 0);
    }
  }
});
test("reference-led templates and versions keep their own server-owned frame", () => {
  for (const id of ["no-scrubs-ai", "wassup-in-a-minute-ai-v5"]) {
    const template = getTemplate(id)!;
    assert.equal(template.aspectRatios.length, 1);
    requireOneTimeTemplate(id, template.durationSeconds[0], "720P", "1:1");
    assert.throws(() => requireOneTimeTemplate(id, template.durationSeconds[0], "720P", "2:1"), /TEMPLATE_NOT_READY/);
  }
  assert.equal(normalizeAspectRatio("2:1"), null);
  assert.equal(normalizeAspectRatio("auto"), null);
});

test("every enabled public template accepts all six delivery frames without changing its native registry frame", () => {
  for (const template of generationTemplates.filter(item => item.display.publicPage !== false && !item.generationPaused)) {
    for (const ratio of OUTPUT_ASPECT_RATIOS) {
      assert.equal(requireOneTimeTemplate(template.id, template.durationSeconds[0], "720P", ratio).id, template.id);
    }
  }
});
