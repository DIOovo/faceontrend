import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildSeeApiRequestBody, getSeeApiGenerationId, mapSeeApiTask, SEEAPI_VIDEO_MODEL } from "../lib/providers/seeapiRequest.ts";
import { generationTemplates } from "../lib/config/generationTemplates.ts";

const referenceTemplate = {
  audio: true,
  generationMode: "reference-edit" as const,
  wan3Prompt: "Keep Images 1 through 2 recognizable and follow Video 1 closely.",
  maxPhotos: 5,
};

test("SeeAPI reference-to-video request preserves image order and maps official fields", () => {
  const body = buildSeeApiRequestBody({
    template: referenceTemplate,
    imageUrls: ["https://files.example/one.png", "https://files.example/two.png"],
    videoUrl: "https://files.example/reference.mp4",
    duration: 12,
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.equal(body.model, SEEAPI_VIDEO_MODEL);
  assert.equal(body.endpoint, "reference-to-video");
  assert.equal(body.provider, "seeapi");
  assert.deepEqual(body.input.reference_images, ["https://files.example/one.png", "https://files.example/two.png"]);
  assert.deepEqual(body.input.reference_video_urls, ["https://files.example/reference.mp4"]);
  assert.equal(body.input.resolution, "720p");
  assert.equal(body.input.duration_seconds, 12);
  assert.equal(body.input.generate_audio, true);
  assert.match(String(body.input.prompt), /@image1/);
  assert.match(String(body.input.prompt), /@image2/);
  assert.match(String(body.input.prompt), /@video1/);
});

test("SeeAPI image-to-video uses the official first-frame field", () => {
  const body = buildSeeApiRequestBody({
    template: { ...referenceTemplate, generationMode: "image-scene", maxPhotos: 1 },
    imageUrls: ["https://files.example/first.png"],
    duration: 10,
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.equal(body.endpoint, "image-to-video");
  assert.equal(body.input.first_frame_image, "https://files.example/first.png");
  assert.equal("reference_images" in body.input, false);
  assert.equal("reference_video_urls" in body.input, false);
});

test("the three new templates map photos and videos to Wan 3.0 reference-to-video", () => {
  const arrest = generationTemplates.find((template) => template.id === "ai-arrest-ai")!;
  const arrestBody = buildSeeApiRequestBody({
    template: {
      audio: arrest.audio,
      generationMode: arrest.generationMode,
      wan3Prompt: arrest.prompt,
      maxPhotos: arrest.maxPhotos,
    },
    imageUrls: ["https://files.example/arrest.png"],
    videoUrl: "https://files.example/arrest-reference.mp4",
    duration: 6,
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.equal(arrestBody.endpoint, "reference-to-video");
  assert.equal(arrestBody.input.duration_seconds, 6);
  assert.deepEqual(arrestBody.input.reference_images, ["https://files.example/arrest.png"]);
  assert.deepEqual(arrestBody.input.reference_video_urls, ["https://files.example/arrest-reference.mp4"]);

  const dime = generationTemplates.find((template) => template.id === "dime-dime-baby-ai")!;
  const dimeBody = buildSeeApiRequestBody({
    template: {
      audio: dime.audio,
      generationMode: dime.generationMode,
      wan3Prompt: dime.prompt,
      maxPhotos: dime.maxPhotos,
    },
    imageUrls: ["https://files.example/dime.png"],
    videoUrl: "https://files.example/reference-9s.mp4",
    duration: 9,
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.equal(dimeBody.endpoint, "reference-to-video");
  assert.equal(dimeBody.input.duration_seconds, 9);
  assert.deepEqual(dimeBody.input.reference_images, ["https://files.example/dime.png"]);
  assert.deepEqual(dimeBody.input.reference_video_urls, ["https://files.example/reference-9s.mp4"]);

  const gemini = generationTemplates.find((template) => template.id === "gemini-rain-couple-ai")!;
  const geminiBody = buildSeeApiRequestBody({
    template: {
      audio: gemini.audio,
      generationMode: gemini.generationMode,
      wan3Prompt: gemini.prompt,
      minPhotos: gemini.minPhotos,
      maxPhotos: gemini.maxPhotos,
    },
    imageUrls: ["https://files.example/person-1.png", "https://files.example/person-2.png"],
    videoUrl: "https://files.example/gemini-reference.mp4",
    duration: 5,
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.equal(geminiBody.endpoint, "reference-to-video");
  assert.deepEqual(geminiBody.input.reference_images, ["https://files.example/person-1.png", "https://files.example/person-2.png"]);
  assert.deepEqual(geminiBody.input.reference_video_urls, ["https://files.example/gemini-reference.mp4"]);
  assert.equal("first_frame_image" in geminiBody.input, false);
  assert.match(String(geminiBody.input.prompt), /@image1 and @image2/);
  assert.match(String(geminiBody.input.prompt), /@video1/);
  assert.throws(() => buildSeeApiRequestBody({
    template: {
      audio: gemini.audio,
      generationMode: gemini.generationMode,
      wan3Prompt: gemini.prompt,
      minPhotos: gemini.minPhotos,
      maxPhotos: gemini.maxPhotos,
    },
    imageUrls: ["https://files.example/person-1.png"],
    duration: 5,
    resolution: "720P",
    aspectRatio: "9:16",
  }), /SEEAPI_PHOTO_COUNT_UNSUPPORTED/);

  const coffee = generationTemplates.find((template) => template.id === "coffee-making-ai")!;
  const coffeeBody = buildSeeApiRequestBody({
    template: {
      audio: coffee.audio,
      generationMode: coffee.generationMode,
      wan3Prompt: coffee.prompt,
      minPhotos: coffee.minPhotos,
      maxPhotos: coffee.maxPhotos,
    },
    imageUrls: ["https://files.example/character-a.png", "https://files.example/character-b.png"],
    videoUrl: "https://files.example/coffee-reference.mp4",
    duration: coffee.durationSeconds[0],
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.equal(coffeeBody.endpoint, "reference-to-video");
  assert.equal(coffeeBody.input.generate_audio, false);
  assert.deepEqual(coffeeBody.input.reference_images, [
    "https://files.example/character-a.png",
    "https://files.example/character-b.png",
  ]);
  assert.deepEqual(coffeeBody.input.reference_video_urls, ["https://files.example/coffee-reference.mp4"]);
  assert.match(String(coffeeBody.input.prompt), /@image1/);
  assert.match(String(coffeeBody.input.prompt), /@image2/);
  assert.match(String(coffeeBody.input.prompt), /@video1/);
});

test("SeeAPI rejects unsupported reference duration and image-to-video photo count", () => {
  assert.throws(() => buildSeeApiRequestBody({
    template: referenceTemplate,
    imageUrls: ["https://files.example/one.png"],
    videoUrl: "https://files.example/reference.mp4",
    duration: 19,
    resolution: "720P",
    aspectRatio: "9:16",
  }), /SEEAPI_REFERENCE_DURATION_UNSUPPORTED/);
  assert.throws(() => buildSeeApiRequestBody({
    template: { ...referenceTemplate, generationMode: "image-scene" },
    imageUrls: ["https://files.example/one.png", "https://files.example/two.png"],
    duration: 10,
    resolution: "720P",
    aspectRatio: "9:16",
  }), /SEEAPI_IMAGE_TO_VIDEO_INPUT_UNSUPPORTED/);
});

test("SeeAPI task states and provider-side credits map without becoming user credits", () => {
  assert.equal(mapSeeApiTask({ generation: { status: "processing", consumed_credits: 20 } }).state, "processing");
  for (const status of ["failed", "canceled", "refunded", "expired"]) {
    const result = mapSeeApiTask({ generation: { status, consumed_credits: 12, refunded_credits: 12 } });
    assert.equal(result.state, "failed");
    assert.equal(result.usage?.consumedProviderCredits, 12);
  }
  const succeeded = mapSeeApiTask({ generation: {
    id: "generation_full_identifier",
    status: "succeeded",
    consumed_credits: 288,
    refunded_credits: 0,
    result: { assets: [
      { type: "image", url: "https://cdn.example/poster.png" },
      { type: "video", url: "https://cdn.example/result.mp4", mime_type: "video/mp4" },
    ] },
  } });
  assert.equal(succeeded.state, "succeeded");
  assert.equal(succeeded.resultUrl, "https://cdn.example/result.mp4");
  assert.equal(succeeded.usage?.provider, "seeapi");
  assert.equal(succeeded.usage?.consumedProviderCredits, 288);
  assert.equal(getSeeApiGenerationId({ generation: {
    id: "generation_full_identifier",
    model: "wan-3-0",
    endpoint: "reference-to-video",
    provider: "seeapi",
  } }, "reference-to-video"), "generation_full_identifier");
  assert.throws(() => getSeeApiGenerationId({ generation: {
    id: "seedance-task",
    model: "seedance-2.0",
    endpoint: "reference-to-video",
    provider: "seeapi",
  } }, "reference-to-video"), /SEEAPI_MODEL_MISMATCH/);
});

test("SeeAPI adapter uses stable idempotency and the shared private-R2 persistence path", async () => {
  const [provider, service] = await Promise.all([
    readFile(new URL("../lib/providers/seeapiVideo.provider.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8"),
  ]);
  assert.match(provider, /Idempotency-Key[\s\S]*pioneertemplate:/);
  assert.match(provider, /getSeeApiGenerationId\(payload, body\.endpoint\)/);
  assert.match(provider, /SEEAPI_CREATE_OUTCOME_UNKNOWN/);
  assert.match(provider, /const serializedBody = JSON\.stringify\(body\)/);
  assert.match(provider, /\/v1\/generations\/\$\{encodeURIComponent\(providerTaskId\)\}/);
  assert.match(service, /refs = await persistResults\(poll\.resultUrl!/);
  assert.match(service, /putResponseObject\(BUCKETS\.results/);
  assert.match(service, /if \(providerUsage\) await store\.update\(job\.id, \{ providerUsage \}\)/);
  const uncertain = service.indexOf('e.message === "SEEAPI_CREATE_OUTCOME_UNKNOWN"');
  const refund = service.indexOf("await refundCredits(input.userId", uncertain);
  assert.ok(uncertain > -1 && refund > uncertain, "unknown create outcomes are handled before the refundable failure path");
  assert.match(service, /GENERATION_STATE_UNCERTAIN/);
});
