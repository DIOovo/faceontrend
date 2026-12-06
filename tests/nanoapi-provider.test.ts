import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  GENJUTSU_MODEL,
  GENJUTSU_MODE,
  buildNanoApiRequestBody,
  getNanoApiTaskId,
  mapNanoApiTask,
  nanoApiPromptForTemplate,
  toNanoApiResolution,
} from "../lib/providers/nanoapiRequest.ts";
import {
  providerIdFromStored,
  templateProviderReady,
} from "../lib/providers/providerSelection.ts";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { getTemplate } from "../lib/config/templates.ts";
import { CREDITS_PER_OUTPUT_SECOND, calculateCreditsRequired } from "../lib/config/creditPolicy.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { fetchNanoApiWithRetry } from "../lib/providers/nanoapiRetry.ts";

const IMAGE_A = "https://example.r2.cloudflarestorage.com/a?X-Amz-Signature=aaa";
const IMAGE_B = "https://example.r2.cloudflarestorage.com/b?X-Amz-Signature=bbb";
const REFERENCE = "https://example.r2.cloudflarestorage.com/ref.mp4?X-Amz-Signature=ccc";

const coffee = generationTemplates.find((template) => template.id === "coffee-making-ai")!;

function motionControlBody() {
  return buildNanoApiRequestBody({
    imageUrls: [IMAGE_A, IMAGE_B],
    videoUrl: REFERENCE,
    resolution: "720P",
    minImages: coffee.minPhotos,
    maxImages: coffee.maxPhotos,
  });
}

test("Genjutsu motion_control maps two signed photos by position plus the signed reference video", () => {
  const body = motionControlBody();
  assert.equal(body.model, GENJUTSU_MODEL);
  assert.equal(body.mode, GENJUTSU_MODE);
  assert.deepEqual(body.image_urls, [IMAGE_A, IMAGE_B]);
  assert.equal(body.video_url, REFERENCE);
  assert.equal(body.resolution, "720p");
});

test("GTA Goodbye sends a 15-second Seedance storyboard with ordered cast and game case references", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const template = getTemplate("gta-5-goodbye-ai");
  assert.ok(template);
  assert.notEqual(template.generationPaused, true);
  assert.equal(template.nanoApiModel, "seedance-2.5");
  assert.deepEqual(template.supportedDurationSeconds, [15]);
  assert.equal(getTemplateGenerationCredits(template.id, 15, "720P"), 250);
  assert.equal(getTemplateGenerationCredits(template.id, 30, "720P"), null);
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.equal(template.wan3ReferenceByDuration?.[15], "GTA5Goodbye/GTA5Goodbyereference-30s-16x9.mp4");
  assert.deepEqual(template.nanoApiFixedReferenceImages, [
    "GTA5Goodbye/Trevor.png",
    "GTA5Goodbye/Michael.png",
    "GTA5Goodbye/Franklin.png",
    "GTA5Goodbye/gta5.png",
    "GTA5Goodbye/gta6.png",
  ]);
  const fixedImageUrls = template.nanoApiFixedReferenceImages!.map(
    path => `https://example.r2.cloudflarestorage.com/${path}?X-Amz-Signature=fixed`,
  );
  const prompt = nanoApiPromptForTemplate(template, [1])!;
  const request = {
    imageUrls: [IMAGE_A],
    fixedImageUrls,
    videoUrl: REFERENCE,
    resolution: "720P",
    aspectRatio: "16:9" as const,
    duration: template.durationSeconds,
    audio: template.audio,
    prompt,
    minImages: template.minPhotos,
    maxImages: template.maxPhotos,
  };
  const body = buildSeedanceRequestBody(request);
  assert.deepEqual(body, {
    model: "seedance-2.5",
    mode: "reference_to_video",
    image_urls: [IMAGE_A, ...fixedImageUrls],
    video_urls: [REFERENCE],
    resolution: "720p",
    aspect_ratio: "16:9",
    duration: 15,
    generate_audio: true,
    prompt,
  });
  assert.throws(() => buildSeedanceRequestBody({ ...request, imageUrls: [] }), /PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildSeedanceRequestBody({ ...request, imageUrls: [IMAGE_A, IMAGE_B] }), /PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildSeedanceRequestBody({ ...request, fixedImageUrls: Array(30).fill(IMAGE_B) }), /PHOTO_COUNT_UNSUPPORTED/);

  const roles = ["departing guest", "viewer's left", "dark suit", "hands over the car keys", "PS4 GTA V game case", "PS5 GTA VI game case"];
  for (const [index, role] of roles.entries()) assert.match(prompt, new RegExp(`@Image${index + 1}: [^\n]*${role}`));
  assert.doesNotMatch(prompt, /\b(?:Trevor|Michael|Franklin)\b/i);
  const shots = prompt.split("\n");
  const handoff = shots.find(shot => shot.startsWith("0–3s:"))!;
  assert.match(handoff, /person from @Image3 hands the guest/);
  assert.match(handoff, /PS5 GTA VI case with the @Image6 cover/);
  assert.match(prompt, /6–8s: The person from @Image4 hands the guest car keys/);
  assert.doesNotMatch(handoff, /@Image5/);
  const stack = shots.find(shot => shot.startsWith("11–12s:"))!;
  assert.match(stack, /PS5 GTA VI case with @Image6 is on top/);
  assert.match(stack, /PS4 GTA V case with @Image5 is underneath/);
  assert.match(prompt, /13.5–15s: Aerial shot/);
});

test("fixed references do not count toward allowed user uploads or bypass the total image limit", () => {
  const input = {
    videoUrl: REFERENCE,
    resolution: "720P",
    minImages: 1,
    maxImages: 1,
    fixedImageUrls: ["Trevor", "Michael", "Franklin", "gta5", "gta6"].map((key) => `https://example.com/${key}.png`),
  };

  for (const imageUrls of [[], [IMAGE_A, IMAGE_B]]) {
    assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  }
  assert.throws(() => buildNanoApiRequestBody({
    ...input,
    imageUrls: [IMAGE_A],
    fixedImageUrls: Array.from({ length: 10 }, (_, index) => `https://example.com/fixed-${index}.png`),
  }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
});

test("Genjutsu request bodies omit an optional prompt and Wan-only fields when not provided", () => {
  const body = motionControlBody();
  assert.deepEqual(Object.keys(body).sort(), ["image_urls", "mode", "model", "resolution", "video_url"]);
  assert.equal("prompt" in body, false);
  assert.equal(JSON.stringify(body).includes("prompt"), false);
  assert.equal("duration" in body, false);
  assert.equal("duration_seconds" in body, false);
  assert.equal("aspect_ratio" in body, false);
  assert.equal("generate_audio" in body, false);
});

test("Genjutsu accepts a short role-mapping prompt and enforces NanoAPI's 5000-character limit", () => {
  const prompt = "The subject in @Image1 is the character on the table in @Video1. The subject in @Image2 is the character who walks into the scene in @Video1.";
  const body = buildNanoApiRequestBody({
    imageUrls: [IMAGE_A, IMAGE_B],
    videoUrl: REFERENCE,
    resolution: "720P",
    prompt,
    minImages: 2,
    maxImages: 2,
  });
  assert.equal(body.prompt, prompt);

  const longPrompt = "x".repeat(6000);
  assert.ok(longPrompt.length > 5000);
  assert.throws(() => buildNanoApiRequestBody({
    imageUrls: [IMAGE_A, IMAGE_B],
    videoUrl: REFERENCE,
    resolution: "720P",
    prompt: longPrompt,
    minImages: 2,
    maxImages: 2,
  }), /NANOAPI_PROMPT_TOO_LONG/);
});

test("Jisoo maps either optional dancer slot to the matching reference-video role", () => {
  const template = generationTemplates.find((item) => item.id === "jisoo-addicted-dance-ai")!;
  assert.equal(
    nanoApiPromptForTemplate(template, [1]),
    "The subject in @Image1 is Dancer 1, the black-haired female character in @Video1.",
  );
  assert.equal(
    nanoApiPromptForTemplate(template, [2]),
    "The subject in @Image1 is Dancer 2, the blonde-haired female character in @Video1.",
  );
  assert.equal(nanoApiPromptForTemplate(template, [1, 2]), template.prompt);
});

test("resolution conversion maps the three tiers and rejects unsupported values", () => {
  assert.equal(toNanoApiResolution("720P"), "720p");
  assert.equal(toNanoApiResolution("1080p"), "1080p");
  assert.equal(toNanoApiResolution("480p"), "480p");
  assert.throws(() => toNanoApiResolution("4K"), /NANOAPI_RESOLUTION_UNSUPPORTED/);
  assert.throws(() => toNanoApiResolution(""), /NANOAPI_RESOLUTION_UNSUPPORTED/);
});

test("only two images are accepted and only public https media URLs are sent upstream", () => {
  assert.throws(() => buildNanoApiRequestBody({
    imageUrls: [IMAGE_A],
    videoUrl: REFERENCE,
    resolution: "720P",
    minImages: 2,
    maxImages: 2,
  }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildNanoApiRequestBody({
    imageUrls: [IMAGE_A, IMAGE_B, "https://example/c.png"],
    videoUrl: REFERENCE,
    resolution: "720P",
    minImages: 2,
    maxImages: 2,
  }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildNanoApiRequestBody({
    imageUrls: ["http://insecure/a.png", IMAGE_B],
    videoUrl: REFERENCE,
    resolution: "720P",
  }), /NANOAPI_IMAGE_URL_INVALID/);
  assert.throws(() => buildNanoApiRequestBody({
    imageUrls: [IMAGE_A, IMAGE_B],
    videoUrl: "https://user:pass@example.com/ref.mp4",
    resolution: "720P",
  }), /NANOAPI_VIDEO_URL_INVALID/);
});

test("task creation reads data.id and refuses a payload for a different model", () => {
  assert.equal(getNanoApiTaskId({
    code: 200,
    message: "success",
    data: { object: "task", id: "tk_01jb8z5q4w3e2r1t0y9u8i7o6p", model: "genjutsu-1.0", status: "queued", error: null },
  }), "tk_01jb8z5q4w3e2r1t0y9u8i7o6p");
  assert.throws(() => getNanoApiTaskId({ data: { id: "tk_x", model: "genjutsu-1.0-lite" } }), /NANOAPI_MODEL_MISMATCH/);
  assert.throws(() => getNanoApiTaskId({ data: { model: "genjutsu-1.0" } }), /NANOAPI_TASK_ID_MISSING/);
  assert.throws(() => getNanoApiTaskId({}), /NANOAPI_TASK_MISSING/);
});

test("Genjutsu task states map onto the existing job states", () => {
  assert.equal(mapNanoApiTask({ data: { status: "queued" } }).state, "queued");
  assert.equal(mapNanoApiTask({ data: { status: "processing" } }).state, "processing");
  assert.equal(mapNanoApiTask({ data: { status: "in_progress" } }).state, "processing");
  assert.equal(mapNanoApiTask({ data: {} }).state, "processing");
  assert.equal(mapNanoApiTask({ data: { status: "succeeded", outputs: [{ url: "https://cdn.example/out.mp4" }] } }).state, "succeeded");
  assert.equal(mapNanoApiTask({ data: { status: "failed", error: { type: "video_too_long" } } }).state, "failed");
  assert.equal(mapNanoApiTask({ data: { status: "failed", error: { type: "invalid_media" } } }).errorCode, "NANOAPI_INVALID_MEDIA");
  assert.equal(mapNanoApiTask({ data: { status: "failed" } }).errorCode, "NANOAPI_TASK_FAILED");
});

test("an unusable or unsafe result URL fails the task instead of delivering it", () => {
  const missing = mapNanoApiTask({ data: { status: "succeeded", outputs: [] } });
  assert.equal(missing.state, "failed");
  assert.equal(missing.errorCode, "NANOAPI_RESULT_URL_UNAVAILABLE");
  for (const url of [
    "http://cdn.example/out.mp4",
    "https://127.0.0.1/out.mp4",
    "https://localhost/out.mp4",
    "https://user:pass@cdn.example/out.mp4",
  ]) {
    const mapped = mapNanoApiTask({ data: { status: "succeeded", outputs: [{ url }] } });
    assert.equal(mapped.state, "failed", url);
    assert.equal(mapped.errorCode, "NANOAPI_RESULT_URL_UNAVAILABLE", url);
  }
  assert.equal(
    mapNanoApiTask({ data: { status: "succeeded", outputs: [{ type: "text" }, { url: "https://cdn.example/out.mp4" }] } }).resultUrl,
    "https://cdn.example/out.mp4",
  );
});

test("NanoAPI USD billing is recorded as provider cost, never as PioneerTemplate credits", () => {
  const succeeded = mapNanoApiTask({
    data: {
      status: "succeeded",
      outputs: [{ url: "https://cdn.example/out.mp4" }],
      billing: { frozen: "1.35", charged: "1.35", refunded: "0.00", billed_seconds: 14.87 },
    },
  });
  assert.deepEqual(succeeded.usage, {
    provider: "nanoapi",
    frozenUsd: 1.35,
    chargedUsd: 1.35,
    refundedUsd: 0,
    billedSeconds: 14.87,
  });

  const failed = mapNanoApiTask({
    data: { status: "failed", error: { type: "invalid_media" }, billing: { frozen: 1.35, charged: 0, refunded: 1.35 } },
  });
  assert.deepEqual(failed.usage, {
    provider: "nanoapi",
    frozenUsd: 1.35,
    chargedUsd: 0,
    refundedUsd: 1.35,
    billedSeconds: undefined,
  });
});

test("every NanoAPI template builds a 720P body regardless of registry prompt length", () => {
  const nanoTemplates = generationTemplates.filter((template) => template.provider === "nanoapi");
  assert.equal(nanoTemplates.length, 79);
  for (const template of nanoTemplates) {
    if (template.nanoApiModel === "seedance-2.5") continue;
    const duration = template.durationSeconds[0];
    assert.ok(template.referenceByDuration[duration], `${template.id} reference for ${duration}s`);
    const body = buildNanoApiRequestBody({
      imageUrls: Array.from({ length: template.minPhotos ?? 1 }, (_, index) => `https://input.invalid/image-${index + 1}.png`),
      videoUrl: "https://input.invalid/reference.mp4",
      resolution: "720P",
      minImages: template.minPhotos ?? 1,
      maxImages: template.maxPhotos ?? 1,
    });
    assert.equal("prompt" in body, false, template.id);
  }
  // The two templates whose registry prompts exceed the removed 5000-character
  // cap must now pass — their prompts never reach the NanoAPI request body.
  const damon = generationTemplates.find((template) => template.id === "damon-salvatore-ai")!;
  const jme = generationTemplates.find((template) => template.id === "jme-ai-video")!;
  assert.ok(damon.prompt.length > 5000, `damon prompt length ${damon.prompt.length}`);
  assert.ok(jme.prompt.length > 5000, `jme prompt length ${jme.prompt.length}`);
});

test("Heaven Hug and Kung Fu Turkey send only the required photos and their scene prompt", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const cases = [
    { id: "heaven-hug-ai", photos: [IMAGE_A, IMAGE_B], mode: "reference-images", scene: /walks toward the landing[\s\S]*tears welling[\s\S]*gentle embrace/ },
    { id: "kung-fu-turkey-ai", photos: [IMAGE_A], mode: "image-scene", scene: /begins to carve[\s\S]*springs off the platter[\s\S]*back-and-forth exchange/ },
  ];
  for (const { id, photos, mode, scene } of cases) {
    const template = getTemplate(id)!;
    assert.equal(template.nanoApiModel, "seedance-2.5");
    assert.equal(template.generationMode, mode);
    assert.deepEqual(template.wan3ReferenceByDuration, {});
    assert.equal(template.minPhotos, photos.length);
    assert.equal(template.maxPhotos, photos.length);
    const prompt = nanoApiPromptForTemplate(template, photos.map((_, index) => index + 1))!;
    assert.match(prompt, scene);
    const args = {
      imageUrls: photos, prompt, minImages: template.minPhotos, maxImages: template.maxPhotos,
      duration: 10, resolution: "720P", aspectRatio: "9:16" as const, audio: true,
    };
    assert.throws(() => buildSeedanceRequestBody({ ...args, imageUrls: photos.slice(1) }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
    assert.throws(() => buildSeedanceRequestBody({ ...args, imageUrls: [...photos, IMAGE_A] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
    const body = buildSeedanceRequestBody(args);
    assert.deepEqual(body.image_urls, photos);
    assert.equal(body.duration, 10);
    assert.equal("video_urls" in body, false);
    assert.equal("video_url" in body, false);
  }
});

test("365 Elevator requires both cast photos and submits the 4:3 video reference", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const template = getTemplate("365-elevator-ai")!;
  assert.equal(template.nanoApiModel, "seedance-2.5");
  assert.equal(template.minPhotos, 2);
  assert.equal(template.maxPhotos, 2);
  assert.equal(template.wan3ReferenceByDuration[14], "365Elevator/365Elevatorcloudflare.mp4");
  const prompt = nanoApiPromptForTemplate(template, [1, 2])!;
  assert.match(prompt, /@Image1 is the sole identity source for the person already waiting/);
  assert.match(prompt, /@Image2 is the sole identity source for the person who enters/);
  assert.match(prompt, /Neither reference performer may appear at any time/);
  for (const slots of [[1], [2], [2, 1], [1, 1], [1, 2, 3]]) {
    assert.throws(() => nanoApiPromptForTemplate(template, slots), /NANOAPI_PHOTO_SLOT_UNSUPPORTED/);
  }
  const input = {
    imageUrls: [IMAGE_A, IMAGE_B], videoUrl: REFERENCE, prompt,
    minImages: template.minPhotos, maxImages: template.maxPhotos,
    duration: 14, resolution: "720P", aspectRatio: "4:3" as const, audio: true,
  };
  assert.throws(() => buildSeedanceRequestBody({ ...input, imageUrls: [IMAGE_A] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  const body = buildSeedanceRequestBody(input);
  assert.deepEqual(body.image_urls, [IMAGE_A, IMAGE_B]);
  assert.deepEqual(body.video_urls, [REFERENCE]);
  assert.equal(body.aspect_ratio, "4:3");
});

test("Waiting On My Fries maps the optional fryer coworker without reassigning the dancer", () => {
  const template = getTemplate("waiting-on-my-fries-ai")!;
  assert.deepEqual(template.wan3ReferenceByDuration, { 22: "WaitingOnMyFries/waitingonmyfriesreference.mp4" });
  const solo = nanoApiPromptForTemplate(template, [1])!;
  assert.match(solo, /@Image1 is only the counter dancer/);
  assert.match(solo, /new fictional coworker/);
  assert.doesNotMatch(solo, /@Image2/);
  const duo = buildNanoApiRequestBody({
    videoUrl: REFERENCE,
    imageUrls: [IMAGE_A, IMAGE_B],
    prompt: nanoApiPromptForTemplate(template, [1, 2]),
    minImages: template.minPhotos,
    maxImages: template.maxPhotos,
    resolution: "720P",
  });
  assert.match(duo.prompt!, /@Image2 is only the coworker/);
  for (const slots of [[], [2], [2, 1], [1, 1], [1, 2, 3]]) {
    assert.throws(() => nanoApiPromptForTemplate(template, slots), /NANOAPI_PHOTO_SLOT_UNSUPPORTED/);
  }
});

test("Eight Legends assigns portraits in order and fills each remaining position with a fictional person", () => {
  const template = getTemplate("eight-legends-ai")!;
  assert.deepEqual(template.wan3ReferenceByDuration, { 13: "EightLegends/EightLegendsreference.mp4" });
  assert.equal(template.audio, false);
  const solo = nanoApiPromptForTemplate(template, [1])!;
  assert.match(solo, /@Image1 supplies only the opening portrait/);
  assert.match(solo, /fictional person for the middle portrait/);
  assert.match(solo, /fictional person for the closing portrait/);
  const duo = nanoApiPromptForTemplate(template, [1, 2])!;
  assert.match(duo, /@Image2 supplies only the middle portrait/);
  assert.match(duo, /fictional person for the closing portrait/);
  const trio = nanoApiPromptForTemplate(template, [1, 2, 3])!;
  assert.match(trio, /@Image3 supplies only the closing portrait/);
  assert.doesNotMatch(trio, /fictional person for the/);
  assert.throws(() => nanoApiPromptForTemplate(template, [1, 3]), /NANOAPI_PHOTO_SLOT_UNSUPPORTED/);
});

test("the NanoAPI registry binding is fail-closed and never falls back to another provider", () => {
  const previous = process.env.NANOAPI_API_KEY;
  try {
    process.env.NANOAPI_API_KEY = "";
    assert.equal(templateProviderReady("nanoapi"), false);
    assert.equal(templateProviderReady(undefined), true);
    assert.equal(templateProviderReady(null), true);
    process.env.NANOAPI_API_KEY = "test-key";
    assert.equal(templateProviderReady("nanoapi"), true);
  } finally {
    if (previous === undefined) delete process.env.NANOAPI_API_KEY;
    else process.env.NANOAPI_API_KEY = previous;
  }

  assert.equal(coffee.provider, "nanoapi");
  assert.deepEqual(generationTemplates.filter((template) => template.provider === "nanoapi").map((template) => template.id),
    ["damon-salvatore-ai", "window-peeper-ai", "jme-ai-video", "halloween-dance-ai", "millionaire-ai", "bulin-47-ai", "bad-times-ai", "ai-arrest-ai", "dime-dime-baby-ai", "gemini-rain-couple-ai", "coffee-making-ai", "jisoo-addicted-dance-ai", "first-time-in-a-fancy-cafe-ai", "end-of-watch-ai", "chipmunks-dance-ai", "flamingo-float-ai", "58th-floor-ai", "2027-new-year-ai-trend", "hop-hop-hop-ai", "first-time-at-a-fancy-restaurant-ai", "money-flex-ai", "bicep-heart-ai", "closing-door-prank-ai", "toc-toc-dance-ai", "wassup-in-a-minute-ai", "my-ride-is-here-ai", "epic-dunk-ai", "burning-bridges-ai", "dame-hombro-ai", "tiny-desk-ai", "fish-cutting-meme-ai", "vossi-bop-ai", "shoulder-carry-ai", "i-love-the-smiths-ai", "can-i-ride-dance-ai", "schooling-seniors-ai", "manchester-united-locker-room-ai", "careless-whisper-car-ai", "shut-up-stormzy-ai", "aint-you-my-gangsta-b-ai", "dito-ang-tingin-ai", "no-scrubs-ai", "drake-hotline-bling-ai", "christmas-pajama-dance-ai", "dancing-dog-pool-party-ai", "celebrity-red-carpet-ai", "hey-boo-come-slide-with-me-ai", "husband-emporium-ai", "gangstas-paradise-ai", "misanthropy-meme-ai", "la-mujer-del-pelotero-ai", "dog-grooming-time-ai", "bigxthaplug-give-it-all-ai", "need-for-speed-ai", "babydoll-dance-ai", "pimpwalk-entrance-ai", "pretend-drive-ai", "king-jin-ai", "dancing-with-santa-ai", "never-let-her-pay-ai", "te-he-perdido-ai", "jingle-bell-brazil-dance-ai", "lil-yachty-walkout-ai", "skibidi-babidi-boo-freestyle-ai", "gta-5-goodbye-ai", "james-bond-reveal-ai", "pet-taxi-ai", "oh-my-carne-asada-ai", "riding-lion-ai", "dropped-truck-gta-6-ai", "bandit-juice-wrld-ai", "waiting-on-my-fries-ai", "the-box-ai", "eight-legends-ai", "ice-ice-baby-dance-ai", "365-elevator-ai", "heaven-hug-ai", "kung-fu-turkey-ai", "shake-it-off-dance-ai"]);
  // Production demo playback comes from R2 via showFile; the stale local demo
  // copy requirement is gone.
  assert.equal(coffee.display.showFile, "CoffeeMakingAI.mp4");
  assert.equal(coffee.display.localDemo, undefined);
});

test("getProvider throws VIDEO_PROVIDER_NOT_CONFIGURED for the NanoAPI-bound template without a key", async () => {
  const [indexSource, oneTimeSource, pageSource, serviceSource] = await Promise.all([
    readFile(new URL("../lib/providers/index.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/config/oneTime.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/templates/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8"),
  ]);
  // Fail closed: no resolve-to-global fallback anywhere in the provider factory.
  assert.match(indexSource, /providerOverride === "nanoapi"/);
  assert.match(indexSource, /throw new VideoProviderConfigurationError\("nanoapi"\)/);
  assert.doesNotMatch(indexSource, /resolveJobProviderId/);
  // Both purchase gates consult the same template readiness check.
  assert.match(oneTimeSource, /templateProviderReady\(template\?\.provider\)/);
  assert.match(pageSource, /templateProviderReady\(generationTemplate\.providerOverride\)/);
  // The page shows the Genjutsu label by registry binding alone.
  assert.match(pageSource, /generationTemplate\?\.providerOverride === "nanoapi"/);
  assert.match(pageSource, /NANOAPI_MODEL_LABEL/);
  // Credits generation resolves the provider before any hold or job insert.
  assert.match(serviceSource, /provider = await getProvider\(template\.providerOverride\)/);
});

test("persisted provider values always resolve back to the provider that created the job", () => {
  assert.equal(providerIdFromStored("nanoapi:nanoapi:genjutsu-1.0:motion_control:720p"), "nanoapi");
  assert.equal(providerIdFromStored("seeapi:seeapi:wan-3-0:reference-to-video:720P:15s"), "seeapi");
  assert.equal(providerIdFromStored("wan3.0-video:wan3:720P:10s"), "bailian");
  assert.equal(providerIdFromStored(""), null);
});

test("every active template is NanoAPI-bound and quotes its own resolution tiers", () => {
  assert.equal(CREDITS_PER_OUTPUT_SECOND, 10);
  assert.equal(coffee.durationSeconds.length, 1);
  const tier = coffee.durationSeconds[0];
  assert.equal(tier, 15);
  assert.deepEqual(coffee.resolutions, ["480P", "720P", "1080P"]);
  assert.equal(calculateCreditsRequired(tier), 150);
  assert.equal(getTemplateGenerationCredits("coffee-making-ai", 15, "480P"), 100);
  assert.equal(getTemplateGenerationCredits("coffee-making-ai", 15, "720P"), 250);
  assert.equal(getTemplateGenerationCredits("coffee-making-ai", 15, "1080P"), 700);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 10, "480P"), 67);
  assert.equal(getTemplateGenerationCredits("damon-salvatore-ai", 15, "720P"), 250);
  assert.equal(getTemplateGenerationCredits("window-peeper-ai", 14, "720P"), 233);
  assert.equal(getTemplateGenerationCredits("window-peeper-ai", 10, "720P"), null);
  assert.equal(getTemplateGenerationCredits("gemini-rain-couple-ai", 5, "1080P"), 233);
  assert.equal(getTemplateGenerationCredits("ai-arrest-ai", 8, "480P"), 53);
  assert.equal(calculateCreditsRequired(5), 50);
  assert.equal(calculateCreditsRequired(10), 100);
});

test("the adapter reuses one idempotency key per job and treats an unreadable create as uncertain", async () => {
  const [provider, service] = await Promise.all([
    readFile(new URL("../lib/providers/nanoapiVideo.provider.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8"),
  ]);
  assert.match(provider, /"Idempotency-Key": `pioneertemplate:\$\{input\.providerIdempotencyKey\}`/);
  assert.match(provider, /nanoApiRequest\("\/tasks"/);
  assert.match(provider, /\/tasks\/\$\{encodeURIComponent\(providerTaskId\)\}/);
  assert.match(provider, /throw new Error\(PROVIDER_CREATE_OUTCOME_UNKNOWN, \{ cause: error \}\)/);
  assert.match(service, /provider = await getProvider\(template\.providerOverride\)/);
  assert.match(service, /e\.message === PROVIDER_CREATE_OUTCOME_UNKNOWN/);
  assert.match(service, /usage\.provider === "nanoapi"/);
  // Role-aware templates derive the server-owned prompt from the selected upload slots.
  assert.match(provider, /nanoApiPromptForTemplate/);
  assert.match(provider, /input\.photoSlots/);
  // The adapter must never send a client-supplied duration to Genjutsu.
  assert.doesNotMatch(provider, /duration_seconds/);
  assert.doesNotMatch(provider, /aspect_ratio/);
});

test("an uncertain create retry reuses the exact body and idempotency key", async () => {
  const init = {
    body: JSON.stringify({ model: "genjutsu-1.0", image_urls: [IMAGE_A], video_url: REFERENCE }),
    headers: { "Idempotency-Key": "pioneertemplate:job-1" },
  };
  const seen: Array<typeof init> = [];
  let attempt = 0;
  const response = await fetchNanoApiWithRetry(async () => {
    seen.push(init);
    attempt += 1;
    if (attempt === 1) throw new Error("connection dropped");
    return new Response('{"data":{"id":"tk_1"}}', { status: 200 });
  }, "create", async () => {});
  assert.equal(response.status, 200);
  assert.equal(seen.length, 2);
  assert.equal(seen[0], seen[1]);
  assert.equal(seen[0].body, seen[1].body);
  assert.equal(seen[0].headers["Idempotency-Key"], seen[1].headers["Idempotency-Key"]);
});

test("NanoAPI create retries honor the full Retry-After value", async () => {
  const waits: number[] = [];
  let attempt = 0;
  const response = await fetchNanoApiWithRetry(async () => {
    attempt += 1;
    if (attempt === 1) return new Response("{}", { status: 429, headers: { "Retry-After": "7" } });
    return new Response("{}", { status: 200 });
  }, "create", async (milliseconds) => { waits.push(milliseconds); });
  assert.equal(response.status, 200);
  assert.deepEqual(waits, [7000]);
});

test("End of Watch keeps its two roles, nine-second tier and NanoAPI prompt", () => {
  const template = generationTemplates.find(item => item.id === "end-of-watch-ai")!;
  assert.deepEqual(template.durationSeconds, [9]);
  assert.equal(template.minPhotos, 2);
  assert.equal(template.maxPhotos, 2);
  const prompt = nanoApiPromptForTemplate({id: template.id, wan3Prompt: template.prompt}, [1,2]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1.*bald character/);
  assert.match(prompt!, /@Image2.*other character/);
  assert.doesNotMatch(prompt!, /replace|swap|face.?swap/i);
});

test("Flamingo Float submits one subject with its scene prompt and rejects a second image", () => {
  const template = generationTemplates.find(item => item.id === "flamingo-float-ai")!;
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.deepEqual(template.durationSeconds, [8]);
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1]);
  assert.equal(prompt, template.prompt);
  const input = {
    imageUrls: ["https://example.invalid/subject.png"],
    videoUrl: "https://example.invalid/flamingo.mp4",
    resolution: "720P", minImages: template.minPhotos, maxImages: template.maxPhotos, prompt,
  };
  assert.equal(buildNanoApiRequestBody(input).image_urls.length, 1);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [...input.imageUrls, "https://example.invalid/other.png"] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.doesNotMatch(prompt!, /face.?swap|replace|swap/i);
});

test("58th Floor keeps both opening-frame roles in its NanoAPI prompt", () => {
  const template = generationTemplates.find(item => item.id === "58th-floor-ai")!;
  assert.deepEqual(template.durationSeconds, [15]);
  assert.deepEqual(template.aspectRatios, ["16:9"]);
  assert.equal(template.referenceByDuration?.[15], "58floor/58floorrefence.mp4");
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1, 2]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1.*left/);
  assert.match(prompt!, /@Image2.*right/);
  assert.doesNotMatch(prompt!, /replace|swap|face.?swap/i);
  const input = {
    imageUrls: ["https://example.invalid/left.png", "https://example.invalid/right.png"],
    videoUrl: "https://example.invalid/reference.mp4",
    resolution: "720P", minImages: template.minPhotos, maxImages: template.maxPhotos, prompt,
  };
  assert.equal(buildNanoApiRequestBody(input).image_urls.length, 2);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: input.imageUrls.slice(0, 1) }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
});

test("2027 New Year submits the uploaded subject to Seedance 2.5 with explicit four-second output", async () => {
  const { buildSeedanceRequestBody, SEEDANCE_MODEL } = await import("../lib/providers/seedanceRequest.ts");
  const { getTemplate } = await import("../lib/config/templates.ts");
  const template = getTemplate("2027-new-year-ai-trend")!;
  assert.equal(template.nanoApiModel, SEEDANCE_MODEL);
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.equal(template.generationMode, "image-scene");
  const body = buildSeedanceRequestBody({ imageUrls: [IMAGE_A], prompt: template.wan3Prompt,
    duration: template.durationSeconds, resolution: "720P", aspectRatio: "9:16", audio: true });
  assert.equal(body.model, "seedance-2.5");
  assert.equal(body.mode, "reference_to_video");
  assert.equal(body.duration, 4);
  assert.equal(body.aspect_ratio, "9:16");
  assert.equal(body.generate_audio, true);
  assert.equal(body.prompt, template.wan3Prompt);
  assert.equal(nanoApiPromptForTemplate(template, [1]), body.prompt);
  assert.match(body.prompt, /subject from @Image1/);
  assert.match(body.prompt, /0:02 to 0:04/);
  assert.match(body.prompt, /Negative prompt:/);
  assert.equal("video_url" in body, false);
  assert.equal("video_urls" in body, false);
  assert.equal(getNanoApiTaskId({ data: { model: SEEDANCE_MODEL, id: "seedance-task" } }, SEEDANCE_MODEL), "seedance-task");
  assert.throws(() => getNanoApiTaskId({ data: { model: GENJUTSU_MODEL, id: "wrong-model" } }, SEEDANCE_MODEL), /MODEL_MISMATCH/);
  assert.throws(() => buildSeedanceRequestBody({ ...body, imageUrls: [], aspectRatio: "9:16", audio: true }), /PHOTO_COUNT/);
  assert.throws(() => buildSeedanceRequestBody({ ...body, imageUrls: [IMAGE_A], aspectRatio: "9:16", audio: true, duration: 3 }), /DURATION_INVALID/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 4, resolution)), [27, 67, 187]);
  const { getTemplateEditorialContent } = await import("../lib/config/templateEditorialContent.ts");
  const pricingFaq = getTemplateEditorialContent(template.id)!.faqs.find(item => item.question === "How many Credits does the 2027 mountain climb cost?")!.answer;
  for (const resolution of ["480P", "720P", "1080P"] as const) {
    assert.ok(pricingFaq.includes(`${getTemplateGenerationCredits(template.id, 4, resolution)} Credits at ${resolution}`));
  }
});

test("Pet Taxi sends ordered passenger and taxi references to Seedance for a five-second scene", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const template = getTemplate("pet-taxi-ai")!;
  assert.equal(template.generationMode, "reference-images");
  assert.deepEqual(template.supportedDurationSeconds, [5]);
  assert.deepEqual(template.supportedResolutions, ["480P", "720P"]);
  assert.deepEqual(template.wan3ReferenceByDuration, {});
  const prompt = nanoApiPromptForTemplate(template, [1, 2])!;
  assert.match(prompt, /@Image1[^.]*passenger/);
  assert.match(prompt, /@Image2[^.]*taxi/);
  assert.ok(prompt.endsWith(template.wan3Prompt));
  const input = {
    imageUrls: [IMAGE_A, IMAGE_B],
    prompt,
    duration: template.durationSeconds,
    resolution: "480P",
    aspectRatio: "9:16" as const,
    audio: template.audio,
  };
  assert.throws(() => buildSeedanceRequestBody(input), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);

  const twoRoleInput = { ...input, minImages: template.minPhotos, maxImages: template.maxPhotos };
  const body = buildSeedanceRequestBody(twoRoleInput);
  assert.deepEqual(body, {
    model: "seedance-2.5",
    mode: "reference_to_video",
    image_urls: [IMAGE_A, IMAGE_B],
    prompt: input.prompt,
    duration: 5,
    resolution: "480p",
    aspect_ratio: "9:16",
    generate_audio: true,
  });
  assert.throws(() => buildSeedanceRequestBody({ ...twoRoleInput, imageUrls: [IMAGE_A] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildSeedanceRequestBody({ ...twoRoleInput, imageUrls: [IMAGE_A, IMAGE_B, IMAGE_A] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
});

test("Oh My Carne Asada sends the neutral motion reference with a new-scene prompt", () => {
  const entry = generationTemplates.find(({ id }) => id === "oh-my-carne-asada-ai")!;
  const template = getTemplate(entry.id)!;
  assert.equal(template.providerOverride, "nanoapi");
  assert.equal(template.nanoApiModel, undefined);
  assert.equal(template.generationMode, "reference-edit");
  assert.deepEqual(template.supportedDurationSeconds, [13]);
  assert.deepEqual(entry.aspectRatios, ["9:16"]);
  assert.equal(entry.display.showFile, "OhMyCarneAsadashow1.mp4");
  assert.equal(entry.referenceVersions, undefined);
  assert.equal(template.audio, true);
  const reference = template.wan3ReferenceByDuration[13];
  assert.equal(reference, "OhMyCarneAsada/OhMyCarneAsadareference-neutral.mp4");

  const prompt = nanoApiPromptForTemplate(template, [1]);
  assert.ok(prompt);
  assert.equal(prompt, template.wan3Prompt);
  assert.match(prompt, /@Image1[^.]*\bonly identity\b/i);
  assert.match(prompt, /@Video1(?=[^.]*\b(?:solely|only)\b)(?=[^.]*\b(?:movements?|motion|choreography)\b)[^.]*\b(?:audio|sound)\b/i);
  assert.match(prompt, /\bexclude\b(?=[^.]*\breference backgrounds\b)(?=[^.]*\boriginal\b[^.]*\bidentity\b)[^.]*\bgreen screen\b/i);

  const input = {
    imageUrls: [IMAGE_A],
    videoUrl: `https://example.r2.cloudflarestorage.com/private/templates/${reference}?X-Amz-Signature=ccc`,
    resolution: "720P",
    minImages: template.minPhotos,
    maxImages: template.maxPhotos,
    prompt,
  };
  assert.deepEqual(buildNanoApiRequestBody(input), {
    model: "genjutsu-1.0",
    mode: "motion_control",
    image_urls: [IMAGE_A],
    video_url: input.videoUrl,
    resolution: "720p",
    prompt,
  });
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [IMAGE_A, IMAGE_B] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  const credits = (["480P", "720P", "1080P"] as const).map(resolution =>
    getTemplateGenerationCredits(template.id, 13, resolution),
  );
  assert.deepEqual(credits, [87, 217, 607]);
});

test("Riding Lion sends one rider photo and preserves the lion from the reference", () => {
  const entry = generationTemplates.find(({ id }) => id === "riding-lion-ai");
  assert.ok(entry);
  const template = getTemplate(entry.id);
  assert.ok(template);
  assert.equal(template.providerOverride, "nanoapi");
  assert.equal(template.nanoApiModel, undefined);
  assert.equal(template.generationMode, "reference-edit");
  assert.deepEqual(template.supportedDurationSeconds, [5]);
  assert.deepEqual(entry.aspectRatios, ["9:16"]);
  assert.equal(template.audio, true);
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.equal(template.nanoApiFixedReferenceImages, undefined);
  assert.equal(entry.display.order, 69);
  assert.equal(entry.display.showFile, "RidingLionshow.mp4");
  const reference = template.wan3ReferenceByDuration[5];
  assert.equal(reference, "RidingLion/RidingLionreference.mp4");

  const prompt = nanoApiPromptForTemplate(template, [1]);
  assert.ok(prompt);
  assert.equal(prompt, template.wan3Prompt);
  assert.match(prompt, /@Image1\b[^.!?]*\bonly identity\b[^.!?]*\b(?:rider|human performer)\b/i);
  assert.match(prompt, /\breplace only (?:that|the) (?:person|rider)\b/i);
  assert.match(prompt, /\b(?:preserve|keep|retain)\b[^.!?]*\blion\b[^.!?]*@Video1\b/i);
  assert.match(prompt, /\bone rider and one lion\b/i);
  assert.match(prompt, /\b(?:remove|exclude)\b[^.!?]*\b(?:original|source|reference)\b[^.!?]*\b(?:person|rider)\b[^.!?]*\bidentity\b/i);

  const input = {
    imageUrls: [IMAGE_A],
    videoUrl: `https://example.r2.cloudflarestorage.com/private/templates/${reference}?X-Amz-Signature=ccc`,
    resolution: "720P",
    minImages: template.minPhotos,
    maxImages: template.maxPhotos,
    prompt,
  };
  assert.deepEqual(buildNanoApiRequestBody(input), {
    model: GENJUTSU_MODEL,
    mode: GENJUTSU_MODE,
    image_urls: [IMAGE_A],
    video_url: input.videoUrl,
    resolution: "720p",
    prompt,
  });
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [IMAGE_A, IMAGE_B] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual(
    (["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 5, resolution)),
    [33, 83, 233],
  );
});

test("Hop Hop Hop preserves opening-frame roles and sends two images to NanoAPI", () => {
  const template = generationTemplates.find(item => item.id === "hop-hop-hop-ai")!;
  assert.deepEqual(template.durationSeconds, [8]);
  assert.deepEqual(template.aspectRatios, ["9:16"]);
  assert.equal(template.referenceByDuration[8], "hophophop/hophophopreference.mp4");
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1, 2]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1.*nearest the camera/);
  assert.match(prompt!, /@Image2.*farther back/);
  assert.match(prompt!, /exchange positions/);
  assert.doesNotMatch(prompt!, /replace|swap|face.?swap/i);
  const input = {
    imageUrls: ["https://example.invalid/near.png", "https://example.invalid/far.png"],
    videoUrl: "https://example.invalid/reference.mp4",
    resolution: "720P", minImages: template.minPhotos, maxImages: template.maxPhotos, prompt,
  };
  const body = buildNanoApiRequestBody(input);
  assert.equal(body.image_urls.length, 2);
  assert.equal(body.video_url, input.videoUrl);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: input.imageUrls.slice(0, 1) }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 8, resolution)), [53, 133, 373]);
});

test("Fancy Restaurant uses one guest, one reflection and the verified thirteen-second reference", () => {
  const template = generationTemplates.find(item => item.id === "first-time-at-a-fancy-restaurant-ai")!;
  assert.equal(template.provider, "nanoapi");
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.deepEqual(template.durationSeconds, [13]);
  assert.deepEqual(template.aspectRatios, ["9:16"]);
  assert.equal(template.referenceByDuration[13], "FirstTimeataFancyRestaurant/FirstTimeataFancyRestaurantreference.mp4");
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1/);
  assert.match(prompt!, /hanging tap/);
  assert.match(prompt!, /reflection belongs to the same uploaded subject/);
  assert.doesNotMatch(prompt!, /@Image2|replace|swap|face.?swap/i);
  const input = { imageUrls: ["https://example.invalid/guest.png"], videoUrl: "https://example.invalid/restaurant.mp4", resolution: "720P", minImages: 1, maxImages: 1, prompt };
  assert.equal(buildNanoApiRequestBody(input).prompt, prompt);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [...input.imageUrls, "https://example.invalid/other.png"] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 13, resolution)), [87, 217, 607]);
});

test("Money Flex sends one subject and its cash sequence to NanoAPI at fifteen seconds", () => {
  const template = generationTemplates.find(item => item.id === "money-flex-ai")!;
  assert.equal(template.provider, "nanoapi");
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.deepEqual(template.durationSeconds, [15]);
  assert.deepEqual(template.aspectRatios, ["9:16"]);
  assert.equal(template.referenceByDuration[15], "MoneyFlex/MoneyFlexreference.mp4");
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1/);
  assert.match(prompt!, /chain of cash bundles/);
  assert.match(prompt!, /wide fan/);
  assert.doesNotMatch(prompt!, /@Image2|replace|swap|face.?swap/i);
  const input = { imageUrls: ["https://example.invalid/subject.png"], videoUrl: "https://example.invalid/moneyflex.mp4", resolution: "720P", minImages: 1, maxImages: 1, prompt };
  assert.equal(buildNanoApiRequestBody(input).prompt, prompt);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [...input.imageUrls, "https://example.invalid/other.png"] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 15, resolution)), [100, 250, 700]);
});

test("Bicep Heart uses one photo and its seven-second reference with shared resolution billing", () => {
  const template = generationTemplates.find(item => item.id === "bicep-heart-ai")!;
  assert.equal(template.provider, "nanoapi");
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.deepEqual(template.durationSeconds, [7]);
  assert.equal(template.referenceByDuration[7], "BicepHeartAI/BicepHeartAIreference.mp4");
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1/);
  assert.match(prompt!, /heart beside the shoulder/);
  assert.doesNotMatch(prompt!, /@Image2|replace|swap|face.?swap/i);
  const input = { imageUrls: ["https://example.invalid/subject.png"], videoUrl: "https://example.invalid/bicepheart.mp4", resolution: "720P", minImages: 1, maxImages: 1, prompt };
  assert.equal(buildNanoApiRequestBody(input).prompt, prompt);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [...input.imageUrls, "https://example.invalid/other.png"] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 7, resolution)), [47, 117, 327]);
  assert.equal(getTemplateGenerationCredits(template.id, 8, "720P"), null);
});

test("Closing Door Prank follows the uploaded twenty-second family reference with one runner photo", () => {
  const template = generationTemplates.find(item => item.id === "closing-door-prank-ai")!;
  assert.equal(template.provider, "nanoapi");
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 1);
  assert.deepEqual(template.durationSeconds, [20]);
  assert.equal(template.referenceByDuration[20], "Closingdoorprank/Closingdoorprankreference.mp4");
  const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1]);
  assert.equal(prompt, template.prompt);
  assert.match(prompt!, /@Image1 as the runner/);
  assert.match(prompt!, /later reaction and close-up shots/);
  assert.doesNotMatch(prompt!, /@Image2|replace|swap|face.?swap/i);
  const input = { imageUrls: ["https://example.invalid/runner.png"], videoUrl: "https://example.invalid/closingdoor.mp4", resolution: "720P", minImages: 1, maxImages: 1, prompt };
  assert.equal(buildNanoApiRequestBody(input).prompt, prompt);
  assert.throws(() => buildNanoApiRequestBody({ ...input, imageUrls: [...input.imageUrls, "https://example.invalid/other.png"] }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 20, resolution)), [133, 333, 933]);
  assert.equal(getTemplateGenerationCredits(template.id, 9, "720P"), null);
});

test("Toc Toc sends exactly the uploaded cast and only the retained doorway reference", () => {
  const template = generationTemplates.find(item => item.id === "toc-toc-dance-ai")!;
  assert.equal(template.provider, "nanoapi");
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 4);
  assert.deepEqual(template.durationSeconds, [12]);
  assert.deepEqual(template.referenceByDuration, { 12: "toctoc/toctocreference.mp4" });
  for (const count of [1, 2, 3, 4]) {
    const slots = Array.from({ length: count }, (_, index) => index + 1);
    const prompt = nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, slots)!;
    assert.ok(prompt.includes(`Show exactly ${count} distinct dancer`));
    assert.match(prompt, /Omit every unuploaded reference dancer completely/);
    assert.doesNotMatch(prompt, /replace|swap|face.?swap/i);
    for (const slot of slots) assert.ok(prompt.includes(`@Image${slot} is Dancer ${slot}`));
    assert.ok(!prompt.includes(`@Image${count + 1}`));
    const urls = slots.map(i => `https://example.invalid/dancer-${i}.png`);
    const body = buildNanoApiRequestBody({ imageUrls: urls, videoUrl: "https://example.invalid/toctoc.mp4", resolution: "720P", minImages: 1, maxImages: 4, prompt });
    assert.equal(body.image_urls.length, count);
    assert.equal(body.prompt, prompt);
  }
  for (const slots of [[], [2], [1, 3], [1, 2, 3, 4, 5]]) assert.throws(() => nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, slots), /NANOAPI_PHOTO_SLOT_UNSUPPORTED/);
  assert.throws(() => buildNanoApiRequestBody({ imageUrls: Array(5).fill("https://example.invalid/person.png"), videoUrl: "https://example.invalid/toctoc.mp4", resolution: "720P", minImages: 1, maxImages: 4 }), /NANOAPI_PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P", "720P", "1080P"] as const).map(resolution => getTemplateGenerationCredits(template.id, 12, resolution)), [80, 200, 560]);
  assert.equal(getTemplateGenerationCredits(template.id, 24, "720P"), null);
  assert.equal(getTemplateGenerationCredits(template.id, 11, "720P"), null);
});

test("Epic Dunk binds one uploaded subject to the original basketball reference and six-second quote", () => {
  const template = generationTemplates.find(item => item.id === "epic-dunk-ai")!;
  assert.equal(template.provider, "nanoapi");
  assert.equal(template.generationMode, "reference-edit");
  assert.equal(template.minPhotos, 1); assert.equal(template.maxPhotos, 1);
  assert.deepEqual(template.durationSeconds, [6]);
  assert.deepEqual(template.aspectRatios, ["16:9"]);
  assert.equal(template.referenceByDuration[6], "EpicDunk/EpicDunkreference.mp4");
  const prompt = nanoApiPromptForTemplate({ id:template.id,wan3Prompt:template.prompt },[1]);
  assert.equal(prompt,template.prompt); assert.match(prompt!,/one-handed slam dunk/);
  assert.doesNotMatch(prompt!,/replace|swap|@Image2/i);
  const input={imageUrls:["https://example.invalid/photo.webp"],videoUrl:"https://example.invalid/EpicDunkreference.mp4",resolution:"720P",minImages:1,maxImages:1,prompt};
  const body=buildNanoApiRequestBody(input); assert.equal(body.model,"genjutsu-1.0");assert.equal(body.video_url,input.videoUrl);assert.equal(body.prompt,prompt);
  assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls:[...input.imageUrls,input.imageUrls[0]]}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"] as const).map(r=>getTemplateGenerationCredits(template.id,6,r)),[40,100,280]);
  assert.equal(getTemplateGenerationCredits(template.id,12,"720P"),null);
});

test("Burning Bridges follows lead motion for one photo and adds new extras for every cast size", () => {
  const t=generationTemplates.find(x=>x.id==='burning-bridges-ai')!;
  assert.equal(t.maxPhotos,5);assert.equal(t.minPhotos,1);
  assert.equal(t.referenceByDuration[29],'burningbridges/burningbridgesreference.mp4');
  for(let n=1;n<=5;n++){
    const slots=Array.from({length:n},(_,i)=>i+1);
    const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},slots)!;
    for(const slot of slots)assert.match(prompt,new RegExp('@Image'+slot));
    assert.match(prompt,/AI-created.*extras/);assert.match(prompt,/None of the original video characters/);
    if(n===1)assert.match(prompt,/performs the foreground lead choreography/);
    else assert.match(prompt,/without fixed image-to-position mapping/);
    assert.doesNotMatch(prompt,new RegExp('@Image'+(n+1)));
    assert.equal(buildNanoApiRequestBody({imageUrls:slots.map(i=>`https://example.invalid/${i}.webp`),videoUrl:'https://example.invalid/ref.mp4',resolution:'720P',minImages:1,maxImages:5,prompt}).prompt,prompt);
  }
  for(const slots of [[],[2],[1,3],[1,2,3,4,5,6]])assert.throws(()=>nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},slots),/PHOTO_SLOT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,29,r)),[193,483,1353]);
});

test("Dame Hombro requests exactly the uploaded cast and omits all original source performers", () => {
  const t=generationTemplates.find(x=>x.id==='dame-hombro-ai')!;
  assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,3);
  assert.equal(t.referenceByDuration[15],'hombro/hombroreference.mp4');
  for(let n=1;n<=3;n++){
    const slots=Array.from({length:n},(_,i)=>i+1);
    const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},slots)!;
    assert.match(prompt,new RegExp(`Show exactly ${n} distinct uploaded subject`));
    for(const i of slots)assert.match(prompt,new RegExp('@Image'+i));
    assert.doesNotMatch(prompt,new RegExp('@Image'+(n+1)));
    assert.match(prompt,/Every unuploaded source role must be absent/);assert.match(prompt,/or an AI extra/);
    assert.doesNotMatch(prompt,/replace|swap/i);
    assert.equal(buildNanoApiRequestBody({imageUrls:slots.map(i=>`https://example.invalid/${i}.webp`),videoUrl:'https://example.invalid/hombro.mp4',resolution:'720P',minImages:1,maxImages:3,prompt}).prompt,prompt);
  }
  for(const slots of [[],[2],[1,3],[1,2,3,4]])assert.throws(()=>nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},slots),/PHOTO_SLOT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"] as const).map(r=>getTemplateGenerationCredits(t.id,15,r)),[100,250,700]);
});

test("Tiny Desk retains every fixed seat when optional uploads have gaps", () => {
  const t=generationTemplates.find(x=>x.id==='tiny-desk-ai')!;
  assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,5);
  assert.equal(t.referenceByDuration[19],'TinyDesk/TinyDeskreference.mp4');
  const roles=['lead singer','keys player','sax player','back-left singer','back-right singer'];
  for(let mask=0;mask<16;mask++){
    const slots=[1,...[2,3,4,5].filter((_,i)=>mask&(1<<i))];
    const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},slots)!;
    for(const [i,slot]of slots.entries())assert.match(prompt,new RegExp(`@Image${i+1} is the ${roles[slot-1]}`));
    assert.doesNotMatch(prompt,new RegExp('@Image'+(slots.length+1)));
    for(const slot of [2,3,4,5].filter(x=>!slots.includes(x)))assert.match(prompt,new RegExp(`The ${roles[slot-1]}.*must be a new fictional AI musician`));
    assert.equal(buildNanoApiRequestBody({imageUrls:slots.map(i=>`https://example.invalid/${i}.webp`),videoUrl:'https://example.invalid/tiny.mp4',resolution:'720P',minImages:1,maxImages:5,prompt}).prompt,prompt);
  }
  const sparse=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,5])!;
  assert.match(sparse,/@Image2 is the back-right singer/);assert.doesNotMatch(sparse,/@Image2 is the keys/);
  for(const slots of [[],[2],[1,1],[1,5,3],[1,6],[1,NaN]])assert.throws(()=>nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},slots),/PHOTO_SLOT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,19,r)),[127,317,887]);
});

test("Fish Cutting uses one uploaded cook, the verified source and the seven-second tier", () => {
  const t=generationTemplates.find(x=>x.id==='fish-cutting-meme-ai')!;
  assert.equal(t.provider,'nanoapi');assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);
  assert.deepEqual(t.aspectRatios,['16:9']);assert.equal(t.referenceByDuration[7],'FishCutting/FishCuttingreference.mp4');
  const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1]);assert.equal(prompt,t.prompt);assert.match(prompt!,/hand-chopping/);assert.doesNotMatch(prompt!,/replace|swap|@Image2/i);
  const input={imageUrls:['https://example.invalid/photo.webp'],videoUrl:'https://example.invalid/FishCuttingreference.mp4',resolution:'720P',minImages:1,maxImages:1,prompt};
  assert.equal(buildNanoApiRequestBody(input).prompt,prompt);assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls:[...input.imageUrls,input.imageUrls[0]]}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,7,r)),[47,117,327]);assert.equal(getTemplateGenerationCredits(t.id,10,'720P'),null);
});


test("Vossi Bop uses one photo, its 21-second bridge reference and matching credits", () => {
  const t=generationTemplates.find(x=>x.id==='vossi-bop-ai')!;
  assert.equal(t.provider,'nanoapi');assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);
  assert.deepEqual(t.aspectRatios,['16:9']);assert.deepEqual(t.durationSeconds,[21]);
  assert.equal(t.referenceByDuration[21],'VossiBop/VossiBopreference.mp4');
  const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1]);
  assert.equal(prompt,t.prompt);assert.doesNotMatch(prompt!,/replace|swap|@Image2/i);
  const input={imageUrls:['https://example.invalid/photo.webp'],videoUrl:'https://example.invalid/VossiBopreference.mp4',resolution:'720P',minImages:1,maxImages:1,prompt};
  const body=buildNanoApiRequestBody(input);assert.equal(body.prompt,prompt);assert.equal(body.video_url,input.videoUrl);
  assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls:[...input.imageUrls,input.imageUrls[0]]}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,21,r)),[140,350,980]);
  assert.equal(getTemplateGenerationCredits(t.id,9,'720P'),null);
});

test("Shoulder Carry requires both ordered roles and uses the nine-second price tier", () => {
  const t=generationTemplates.find(x=>x.id==='shoulder-carry-ai')!;
  assert.equal(t.provider,'nanoapi');assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
  assert.deepEqual(t.aspectRatios,['9:16']);assert.deepEqual(t.durationSeconds,[9]);
  assert.equal(t.referenceByDuration[9],'Imtheone/Imtheonereference.mp4');
  const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,2]);
  assert.equal(prompt,t.prompt);assert.match(prompt!,/@Image1 is the carrier/);assert.match(prompt!,/@Image2 is the rider/);assert.doesNotMatch(prompt!,/replace|swap|face.?swap/i);
  const input={imageUrls:['https://example.invalid/carrier.webp','https://example.invalid/rider.webp'],videoUrl:'https://example.invalid/reference.mp4',resolution:'720P',minImages:2,maxImages:2,prompt};
  const body=buildNanoApiRequestBody(input);assert.deepEqual(body.image_urls,input.imageUrls);assert.equal(body.prompt,prompt);
  for(const urls of [input.imageUrls.slice(0,1),[...input.imageUrls,input.imageUrls[0]]])assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls:urls}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,9,r)),[60,150,420]);
  assert.equal(getTemplateGenerationCredits(t.id,6,'720P'),null);
});

test("I Love The Smiths keeps two fixed elevator roles and the verified reference tier", () => {
  const t=generationTemplates.find(x=>x.id==='i-love-the-smiths-ai')!;
  assert.equal(t.provider,'nanoapi');assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
  assert.deepEqual(t.durationSeconds,[19]);assert.deepEqual(t.aspectRatios,['16:9']);
  assert.equal(t.referenceByDuration[19],'ILoveTheSmiths/ILoveTheSmithsreference.mp4');
  const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,2]);
  assert.equal(prompt,t.prompt);assert.match(prompt!,/@Image1 is the listener/);assert.match(prompt!,/@Image2 is the speaker/);assert.doesNotMatch(prompt!,/replace|swap|face.?swap/i);
  const input={imageUrls:['https://example.invalid/listener.webp','https://example.invalid/speaker.webp'],videoUrl:'https://example.invalid/reference.mp4',resolution:'720P',minImages:2,maxImages:2,prompt};
  const body=buildNanoApiRequestBody(input);assert.deepEqual(body.image_urls,input.imageUrls);assert.equal(body.prompt,prompt);
  for(const imageUrls of [input.imageUrls.slice(0,1),[...input.imageUrls,input.imageUrls[0]]])assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,19,r)),[127,317,887]);
  assert.equal(getTemplateGenerationCredits(t.id,15,'720P'),null);
});

test("Can I Ride binds both opening-frame dancers to its ten-second reference tier", () => {
  const t=generationTemplates.find(x=>x.id==='can-i-ride-dance-ai')!;
  assert.equal(t.provider,'nanoapi');assert.equal(t.minPhotos,2);assert.equal(t.maxPhotos,2);
  assert.deepEqual(t.durationSeconds,[10]);assert.deepEqual(t.aspectRatios,['9:16']);
  assert.equal(t.referenceByDuration[10],'CanIRideDance/CanIRideDanceshowreference.mp4');
  const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,2]);
  assert.equal(prompt,t.prompt);assert.match(prompt!,/@Image1 is the dancer on the viewer's left/);assert.match(prompt!,/@Image2 is the dancer on the viewer's right/);assert.doesNotMatch(prompt!,/replace|swap|face.?swap/i);
  const input={imageUrls:['https://example.invalid/left.webp','https://example.invalid/right.webp'],videoUrl:'https://example.invalid/reference.mp4',resolution:'720P',minImages:2,maxImages:2,prompt};
  const body=buildNanoApiRequestBody(input);assert.deepEqual(body.image_urls,input.imageUrls);assert.equal(body.prompt,prompt);
  for(const imageUrls of [input.imageUrls.slice(0,1),[...input.imageUrls,input.imageUrls[0]]])assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,10,r)),[67,167,467]);
  assert.equal(getTemplateGenerationCredits(t.id,15,'720P'),null);
});

test("locker room uses exactly three ordered roles and the verified reference", () => {
  const t=generationTemplates.find(x=>x.id==='manchester-united-locker-room-ai')!;
  assert.equal(t.minPhotos,3);assert.equal(t.maxPhotos,3);assert.deepEqual(t.aspectRatios,['9:16']);
  assert.equal(t.referenceByDuration[10],'ManchesterUnitedLockerRoom/ManchesterUnitedLockerRoomshowreference.mp4');
  const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,2,3]);
  assert.match(prompt!,/@Image1 is the seated/);assert.match(prompt!,/@Image2 is the person already standing/);assert.match(prompt!,/@Image3 is the person entering/);
  const input={imageUrls:['https://input.invalid/seated.png','https://input.invalid/standing.png','https://input.invalid/entering.png'],videoUrl:'https://input.invalid/reference.mp4',resolution:'720P',minImages:3,maxImages:3,prompt};
  assert.deepEqual(buildNanoApiRequestBody(input).image_urls,input.imageUrls);
  for(const imageUrls of [input.imageUrls.slice(0,2),[...input.imageUrls,input.imageUrls[0]]])assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls}),/PHOTO_COUNT_UNSUPPORTED/);
  assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,10,r)),[67,167,467]);
});
test("Schooling Seniors uses an optional opening partner and the preformatted reference",()=>{
 const t=generationTemplates.find(x=>x.id==='schooling-seniors-ai')!;assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,2);assert.deepEqual(t.aspectRatios,['16:9']);
 assert.equal(t.referenceByDuration[10],'schoolingseniors/schoolingseniorsreference.mp4');
 const solo=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1]);assert.match(solo!,/fictional AI extra/);assert.doesNotMatch(solo!,/@Image2/);
 const duo=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,2]);assert.match(duo!,/@Image2 is the opening partner/);
});

test("The Office Car keeps three seat roles and its fifteen-second pricing",()=>{
 const t=generationTemplates.find(x=>x.id==='careless-whisper-car-ai')!;assert.equal(t.minPhotos,3);assert.equal(t.maxPhotos,3);assert.deepEqual(t.aspectRatios,['9:16']);assert.equal(t.referenceByDuration[15],'TheOfficeCarAI/TheOfficeCarAI.mp4');
 const prompt=nanoApiPromptForTemplate({id:t.id,wan3Prompt:t.prompt},[1,2,3]);assert.match(prompt!,/@Image1 is the driver/);assert.match(prompt!,/@Image2 is the front passenger/);assert.match(prompt!,/@Image3 is the passenger in the back seat/);
 const input={imageUrls:['https://input.invalid/a.png','https://input.invalid/b.png','https://input.invalid/c.png'],videoUrl:'https://input.invalid/reference.mp4',resolution:'720P',minImages:3,maxImages:3,prompt};assert.deepEqual(buildNanoApiRequestBody(input).image_urls,input.imageUrls);assert.throws(()=>buildNanoApiRequestBody({...input,imageUrls:input.imageUrls.slice(0,2)}),/PHOTO_COUNT_UNSUPPORTED/);
 assert.deepEqual((["480P","720P","1080P"]as const).map(r=>getTemplateGenerationCredits(t.id,15,r)),[100,250,700]);
});

test("Dancing with Santa replaces only the red-shirt dancer and preserves Santa",()=>{
 const t=generationTemplates.find(t=>t.id==="dancing-with-santa-ai")!;
 assert.equal(t.minPhotos,1);assert.equal(t.maxPhotos,1);assert.deepEqual(t.durationSeconds,[15]);
 assert.equal(t.referenceByDuration[15],"DancingWithSanta/DancingWithSantareference.mp4");
 assert.match(t.prompt,/@Image1 replaces only the woman wearing the red-and-white striped top/);
 assert.match(t.prompt,/Do not replace Santa Claus/);assert.match(t.prompt,/Never retain the original woman/);
});

test("Dropped Truck sends one vehicle photo and the downtown reference to Seedance", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const template = getTemplate("dropped-truck-gta-6-ai");
  assert.ok(template);
  assert.equal(template.nanoApiModel, "seedance-2.5");
  assert.equal(template.generationMode, "reference-edit");
  assert.deepEqual(template.supportedDurationSeconds, [10]);
  const reference = template.wan3ReferenceByDuration[10];
  assert.equal(reference, "DroppedTruckGTA6/DroppedTruckGTA6reference.mp4");

  const prompt = nanoApiPromptForTemplate(template, [1]);
  assert.ok(prompt);
  assert.match(prompt, /replace only the foreground black lowered single-cab pickup with the vehicle in @Image1/i);
  assert.match(prompt, /background traffic as staged in @Video1/);
  const videoUrl = `https://example.r2.cloudflarestorage.com/private/templates/${reference}?X-Amz-Signature=ccc`;
  const input = {
    imageUrls: [IMAGE_A],
    videoUrl,
    prompt,
    minImages: template.minPhotos,
    maxImages: template.maxPhotos,
    duration: 10,
    resolution: "720P",
    aspectRatio: "16:9" as const,
    audio: template.audio,
  };
  assert.deepEqual(buildSeedanceRequestBody(input), {
    model: "seedance-2.5",
    mode: "reference_to_video",
    image_urls: [IMAGE_A],
    video_urls: [videoUrl],
    prompt,
    duration: 10,
    resolution: "720p",
    aspect_ratio: "16:9",
    generate_audio: true,
  });
  assert.throws(() => buildSeedanceRequestBody({ ...input, imageUrls: [IMAGE_A, IMAGE_B] }), /PHOTO_COUNT_UNSUPPORTED/);
  assert.equal(getTemplateGenerationCredits(template.id, 10, "720P"), 167);
});

test("Bandit requires both photos in role order before building a Seedance request", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const template = getTemplate("bandit-juice-wrld-ai");
  assert.ok(template);
  assert.equal(template.nanoApiModel, "seedance-2.5");
  assert.equal(template.minPhotos, 2);
  assert.equal(template.maxPhotos, 2);
  assert.deepEqual(template.supportedDurationSeconds, [15]);
  assert.equal(template.wan3ReferenceByDuration[15], "BanditJuiceWRLD/BanditJuiceWRLDreference.mp4");
  const duo = nanoApiPromptForTemplate(template, [1, 2])!;
  assert.match(duo, /@Image1 replaces only the dark-haired lead/);
  assert.match(duo, /@Image2 replaces only the blonde performer/);
  assert.doesNotMatch(duo, /uses a new fictional performer/);
  for (const slots of [[], [1], [2], [0, 2], [1, 3], [2, 2], [2, 1]]) {
    assert.throws(() => nanoApiPromptForTemplate(template, slots), /PHOTO_SLOT_UNSUPPORTED/);
  }

  const input = {
    imageUrls: [IMAGE_A, IMAGE_B],
    videoUrl: "https://input.invalid/bandit-reference.mp4",
    minImages: template.minPhotos,
    maxImages: template.maxPhotos,
    prompt: duo,
    duration: 15,
    resolution: "720P",
    aspectRatio: "9:16" as const,
    audio: template.audio,
  };
  const request = buildSeedanceRequestBody(input);
  assert.throws(() => buildSeedanceRequestBody({ ...input, imageUrls: [IMAGE_A] }), /PHOTO_COUNT_UNSUPPORTED/);
  assert.equal(request.aspect_ratio, "9:16");
  assert.equal(request.generate_audio, true);
  assert.deepEqual(request.image_urls, [IMAGE_A, IMAGE_B]);
});

test("Ice Ice Baby maps either photo slot and uses the verified video reference", async () => {
  const { buildSeedanceRequestBody } = await import("../lib/providers/seedanceRequest.ts");
  const template = getTemplate("ice-ice-baby-dance-ai")!;
  assert.equal(template.wan3ReferenceByDuration?.[12], "iceicebaby/iceicebabyreference.mp4");
  assert.equal(template.minPhotos, 1);
  assert.equal(template.maxPhotos, 2);
  const left = nanoApiPromptForTemplate(template, [1])!;
  const right = nanoApiPromptForTemplate(template, [2])!;
  const both = nanoApiPromptForTemplate(template, [1, 2])!;
  assert.match(left, /@Image1 is the sole identity source for the viewer-left dancer/);
  assert.match(left, /fictional adult as the viewer-right dancer/);
  assert.match(right, /@Image1 is the sole identity source for the viewer-right dancer/);
  assert.match(right, /fictional adult as the viewer-left dancer/);
  assert.match(both, /@Image2 is the sole identity source for the viewer-right dancer/);
  assert.doesNotMatch(both, /fictional adult as/);
  assert.match(right, /Never retain, reconstruct or briefly reveal either original reference dancer/);
  assert.throws(() => nanoApiPromptForTemplate(template, [2, 2]), /PHOTO_SLOT_UNSUPPORTED/);
  const videoUrl = "https://input.invalid/reference.mp4";
  const body = buildSeedanceRequestBody({ imageUrls: [IMAGE_A], videoUrl, minImages: 1, maxImages: 2, prompt: right, duration: 12, resolution: "720P", aspectRatio: "9:16", audio: true });
  assert.deepEqual(body.video_urls, [videoUrl]);
  assert.equal("video_url" in body, false);
});
