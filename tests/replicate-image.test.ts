import assert from "node:assert/strict";
import sharp from "sharp";
import test, { type TestContext } from "node:test";
import { nanoBanana, isNanoBananaResolution, isNanoBananaAspectRatio, parseNanoBananaPrompt } from "../lib/config/nanoBanana.ts";
import { NANO_BANANA_IMAGE_CREDITS } from "../lib/config/pricing.ts";
import { historyItem, jobResult } from "../lib/jobs/history.ts";
import type { JobRecord } from "../lib/jobs/store.ts";
import { createNanoBananaJob, isReplicateImageResultUrl, pollNanoBananaJob, replicateImageConfigured, replicateImageToPng } from "../lib/providers/replicateImage.provider.ts";

const spec = { prompt: "A cyclist at sunrise", resolution: "4K", aspectRatio: "9:16" } as const;
const output = "https://tjzk.replicate.delivery/file/result.png";
const predictionId = "prediction-01";

function setTestToken(t: TestContext, token?: string) {
  const original = process.env.REPLICATE_API_TOKEN;
  if (token) process.env.REPLICATE_API_TOKEN = token;
  else delete process.env.REPLICATE_API_TOKEN;
  t.after(() => {
    if (original === undefined) delete process.env.REPLICATE_API_TOKEN;
    else process.env.REPLICATE_API_TOKEN = original;
  });
}

test("the image tiers are validated and use one server-owned credit schedule", () => {
  assert.deepEqual(nanoBanana.resolutions.map((tier) => NANO_BANANA_IMAGE_CREDITS[tier]), [10, 20, 30]);
  assert.equal(isNanoBananaResolution("4K"), true);
  assert.equal(isNanoBananaResolution("8K"), false);
  assert.equal(isNanoBananaAspectRatio("9:16"), true);
  assert.equal(isNanoBananaAspectRatio("auto"), false);
  assert.equal(parseNanoBananaPrompt("  Hello  "), "Hello");
  assert.equal(parseNanoBananaPrompt("   "), null);
  assert.equal(parseNanoBananaPrompt("a".repeat(nanoBanana.maxPromptLength + 1)), null);
  assert.equal(parseNanoBananaPrompt(new Blob(["A prompt"])), null);
});

test("an empty Replicate token prevents creation before any provider request", async (t) => {
  setTestToken(t);
  t.mock.method(globalThis, "fetch", () => assert.fail("must not contact Replicate"));
  assert.equal(replicateImageConfigured(), false);
  await assert.rejects(createNanoBananaJob(spec), /REPLICATE_NOT_CONFIGURED/);
});

test("Replicate receives an async single PNG prediction with an optional photo", async (t) => {
  setTestToken(t, "mock-only-token");
  const expected = {
    prompt: spec.prompt,
    resolution: "4K",
    aspect_ratio: "9:16",
    output_format: "png",
  };
  const photoUrl = "https://example.com/private-photo.png";
  const requests: unknown[] = [];
  t.mock.method(globalThis, "fetch", async (url: Parameters<typeof fetch>[0], init?: RequestInit) => {
    assert.equal(url, "https://api.replicate.com/v1/models/google/nano-banana-3/predictions");
    assert.equal(init?.method, "POST");
    const headers = new Headers(init?.headers);
    assert.equal(headers.get("authorization"), "Bearer mock-only-token");
    assert.equal(headers.get("prefer"), null);
    requests.push(JSON.parse(String(init?.body)));
    return Response.json({ id: predictionId });
  });
  assert.equal(await createNanoBananaJob(spec), predictionId);
  assert.equal(await createNanoBananaJob({ ...spec, photoUrl }), predictionId);
  assert.deepEqual(requests, [
    { input: expected },
    { input: { ...expected, image_input: [photoUrl] } },
  ]);
});

test("only a definitive rejection permits refunding a creation attempt", async (t) => {
  setTestToken(t, "mock-only-token");
  let response = new Response("", { status: 422 });
  let attempts = 0;
  t.mock.method(globalThis, "fetch", async () => {
    attempts++;
    return response;
  });
  await assert.rejects(createNanoBananaJob(spec), /REPLICATE_CREATE_REJECTED/);
  response = new Response("", { status: 503 });
  await assert.rejects(createNanoBananaJob(spec), /PROVIDER_CREATE_OUTCOME_UNKNOWN/);
  response = Response.json({});
  await assert.rejects(createNanoBananaJob(spec), /PROVIDER_CREATE_OUTCOME_UNKNOWN/);
  assert.equal(attempts, 3);
});

test("Replicate polling recognizes progress, failures and PNG result URLs", async (t) => {
  setTestToken(t, "mock-only-token");
  let prediction: Record<string, unknown> = { status: "starting" };
  t.mock.method(globalThis, "fetch", async (url: Parameters<typeof fetch>[0], init?: RequestInit) => {
    assert.equal(url, `https://api.replicate.com/v1/predictions/${predictionId}`);
    assert.equal(init?.redirect, "error");
    return Response.json(prediction);
  });
  assert.deepEqual(await pollNanoBananaJob(predictionId), { state: "queued" });
  prediction = { status: "processing" };
  assert.deepEqual(await pollNanoBananaJob(predictionId), { state: "processing" });
  prediction = { status: "succeeded", output };
  assert.deepEqual(await pollNanoBananaJob(predictionId), { state: "succeeded", resultUrl: output });
  prediction = { status: "succeeded", output: "https://replicate.delivery.example.com/image.png" };
  await assert.rejects(pollNanoBananaJob(predictionId), /REPLICATE_OUTPUT_INVALID/);
  prediction = { status: "canceled" };
  assert.deepEqual(await pollNanoBananaJob(predictionId), { state: "failed", errorCode: "REPLICATE_GENERATION_FAILED" });
  assert.equal(isReplicateImageResultUrl("https://user@replicate.delivery/image.png"), false);
  assert.equal(isReplicateImageResultUrl("http://replicate.delivery/image.png"), false);
});

test("Nano Banana job history returns the owner's PNG endpoint and hides the private object reference", () => {
  const job = { id: "image-job", templateId: nanoBanana.id, status: "succeeded", posterRef: "r2:private:image.png" } as JobRecord;
  const imageUrl = "/api/download/image-job?v=image";
  assert.deepEqual(jobResult(job), { imageUrl });
  assert.equal(historyItem(job).imageUrl, imageUrl);
  assert.equal(historyItem(job).videoUrl, null);
  assert.doesNotMatch(JSON.stringify(historyItem(job)), /r2:private/);
  assert.equal(jobResult({ ...job, status: "processing" }), undefined);
});


test("a mislabeled JPEG from Replicate is saved as a real PNG at the same size", async () => {
  const jpeg = await sharp({ create: { width: 16, height: 9, channels: 3, background: "#ffd86b" } }).jpeg().toBuffer();
  const png = await replicateImageToPng(jpeg);
  const { format, width, height } = await sharp(png).metadata();
  assert.deepEqual({ format, width, height }, { format: "png", width: 16, height: 9 });
  assert.equal(await replicateImageToPng(png), png);
  await assert.rejects(replicateImageToPng(Buffer.from("<html>error</html>")), /REPLICATE_IMAGE_TYPE_INVALID/);
});
