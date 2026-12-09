import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  calculateCreditsRequired,
  CREDITS_PER_OUTPUT_SECOND,
} from "../lib/config/creditPolicy.ts";
import { getGenerationCredits, getTemplateGenerationCredits, getTemplateResolutionPricing, normalizeDuration } from "../lib/config/pricing.ts";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { getTemplate } from "../lib/config/video.ts";

test("PioneerTemplate charges exactly ten credits per submitted output second", () => {
  assert.equal(CREDITS_PER_OUTPUT_SECOND, 10);
  for (const [seconds, expected] of [[5, 50], [10, 100], [13, 130], [15, 150], [19, 190]]) {
    assert.equal(calculateCreditsRequired(seconds), expected);
  }
});

test("credit pricing is independent of resolution and rejects invalid durations", () => {
  assert.equal(getGenerationCredits(13, "480P"), 130);
  assert.equal(getGenerationCredits(13, "720P"), 130);
  for (const invalid of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(normalizeDuration(invalid), null);
    assert.throws(() => calculateCreditsRequired(invalid));
  }
});

test("every catalog template prices exactly its supported resolutions", () => {
  for (const template of templateCatalog) {
    assert.ok(template.supportedDurationSeconds.length > 0, template.slug);
    const pricing = getTemplateResolutionPricing(template.slug, template.supportedDurationSeconds[0]);
    assert.deepEqual(
      pricing?.map((item) => item.id),
      getTemplate(template.slug)?.resolutions,
      template.slug,
    );
  }
});

test("every active template quotes server-side tiers scaled from its duration and rejects unsold combinations", () => {
  const singleDurationPrices: Record<string, { duration: number; prices: [number, number, number | null] }> = {
    "pet-taxi-ai": { duration: 5, prices: [33, 83, null] },
    "window-peeper-ai": { duration: 14, prices: [93, 233, 653] },
    "jme-ai-video": { duration: 14, prices: [93, 233, 653] },
    "halloween-dance-ai": { duration: 12, prices: [80, 200, 560] },
    "millionaire-ai": { duration: 13, prices: [87, 217, 607] },
    "bulin-47-ai": { duration: 15, prices: [100, 250, 700] },
    "bad-times-ai": { duration: 15, prices: [100, 250, 700] },
    "ai-arrest-ai": { duration: 8, prices: [53, 133, 373] },
    "dime-dime-baby-ai": { duration: 9, prices: [60, 150, 420] },
    "gemini-rain-couple-ai": { duration: 5, prices: [33, 83, 233] },
    "coffee-making-ai": { duration: 15, prices: [100, 250, 700] },
    "first-time-in-a-fancy-cafe-ai": { duration: 21, prices: [140, 350, 980] },
  };
  const resolutionIds = ["480P", "720P", "1080P"] as const;
  for (const [slug, spec] of Object.entries(singleDurationPrices)) {
    spec.prices.forEach((credits, index) => {
      assert.equal(
        getTemplateGenerationCredits(slug, spec.duration, resolutionIds[index]),
        credits,
        `${slug} ${spec.duration}s ${resolutionIds[index]}`,
      );
    });
    assert.equal(getTemplateGenerationCredits(slug, 1, "720P"), null, slug);
  }
  // Damon Salvatore sells two durations with independently scaled prices.
  for (const [duration, prices] of [[15, [100, 250, 700]], [23, [153, 383, 1073]]] as const) {
    resolutionIds.forEach((resolution, index) => {
      assert.equal(getTemplateGenerationCredits("jisoo-addicted-dance-ai", duration, resolution), prices[index]);
    });
    assert.deepEqual(getTemplateResolutionPricing("jisoo-addicted-dance-ai", duration)?.map((tier) => tier.credits), [...prices]);
  }
  assert.equal(getTemplateGenerationCredits("jisoo-addicted-dance-ai", 14, "720P"), null);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 10, "480P"), 67);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 10, "720P"), 167);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 10, "1080P"), 467);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 15, "480P"), 100);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 15, "720P"), 250);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 15, "1080P"), 700);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 12, "720P"), null);
  assert.deepEqual(
    getTemplateResolutionPricing("coffee-making-ai")?.map((item) => [item.id, item.credits]),
    [["480P", 100], ["720P", 250], ["1080P", 700]],
  );
  assert.deepEqual(
    getTemplateResolutionPricing("damon-salvatore-ai", 10)?.map((item) => [item.id, item.credits]),
    [["480P", 67], ["720P", 167], ["1080P", 467]],
  );
  // Templates outside the tier table keep the duration × 10 fallback.
  assert.equal(getTemplateGenerationCredits(null, 15, "720P"), 150);
});

test("server billing, client display and template instructions use the same policy", async () => {
  const [service, generator, agents, variables, oneTimeMigration] = await Promise.all([
    readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/generator/GeneratorTool.tsx", import.meta.url), "utf8"),
    readFile(new URL("../AGENTS.md", import.meta.url), "utf8"),
    readFile(new URL("../NEW_TEMPLATE_VARIABLES.md", import.meta.url), "utf8"),
    readFile(new URL("../neon/migrations/0001_faceontrend.sql", import.meta.url), "utf8"),
  ]);
  assert.match(service, /getTemplateGenerationCredits\(template\.id,\s*duration,\s*videoResolution\)/);
  assert.doesNotMatch(service, /getGenerationCredits\(duration,\s*resolution\)/);
  assert.match(generator, /\{selectedDuration\}s/);
  assert.doesNotMatch(generator, />15s</);
  assert.match(agents, /getTemplateGenerationCredits\(\)/);
  assert.match(variables, /Do not add `credits_per_second`/);
  assert.match(oneTimeMigration, /credits_charged[^\n]*\n[\s\S]*?0,/i);
});
