import assert from "node:assert/strict";
import test from "node:test";
import { gtaLoadingScreen } from "../lib/config/gtaLoadingScreen.ts";
import { getNanoApiTaskId, mapNanoApiTask } from "../lib/providers/nanoapiRequest.ts";
import { buildLoadingScreenRequest } from "../lib/providers/nanoapiImageRequest.ts";
import { historyItem, jobResult } from "../lib/jobs/history.ts";
import type { JobRecord } from "../lib/jobs/store.ts";

test("the GTA poster request uses GPT Image 2.6 Flare at Medium quality for one 1K PNG", () => {
  const photo = "https://uploads.example.com/signed/photo.png";
  const request = buildLoadingScreenRequest(photo);
  assert.deepEqual(request, {
    model: "gpt-image-2.6",
    prompt: request.prompt,
    image_urls: [photo],
    resolution: "1k",
    aspect_ratio: "9:16",
    variant: "flare",
    quality: "medium",
    output_format: "png",
    num_outputs: 1,
  });
  assert.match(request.prompt, /@Image1/);
  assert.match(request.prompt, /For a vehicle photo, make that vehicle the only subject/);
  assert.match(request.prompt, /Keep the entire car and both visible wheels inside the vertical composition/);
  assert.throws(() => buildLoadingScreenRequest("file:///tmp/photo.png"), /NANOAPI_IMAGE_URL_INVALID/);
});

test("NanoAPI image tasks consume only image outputs and retain an incomplete success for recovery", () => {
  const audio = { type: "video", url: "https://cdn.nanoapi.ai/h/example.mp4" };
  const image = { type: "image", url: "https://cdn.nanoapi.ai/h/example.png" };
  const data = { id: "tk_image", model: gtaLoadingScreen.model, status: "succeeded", outputs: [audio, image] };
  assert.equal(getNanoApiTaskId({ data }, gtaLoadingScreen.model), data.id);
  assert.equal(mapNanoApiTask({ data }, "image").resultUrl, image.url);
  assert.throws(() => mapNanoApiTask({ data: { ...data, outputs: [audio] } }, "image"), /NANOAPI_IMAGE_RESULT_UNAVAILABLE/);
  assert.equal(mapNanoApiTask({ data: { ...data, status: "failed", error: { type: "content_policy" } } }, "image").errorCode, "NANOAPI_CONTENT_POLICY");
});

test("image jobs have a private PNG download in history and no MP4 URL", () => {
  const job = { id: "poster-job", templateId: gtaLoadingScreen.id, status: "succeeded", posterRef: "r2:private:poster.png" } as JobRecord;
  const imageUrl = "/api/download/poster-job?v=image";
  assert.deepEqual(jobResult(job), { imageUrl });
  assert.equal(historyItem(job).imageUrl, imageUrl);
  assert.equal(historyItem(job).videoUrl, null);
  assert.doesNotMatch(JSON.stringify(historyItem(job)), /r2:private/);
  assert.equal(historyItem({ ...job, status: "processing" }).imageUrl, null);
});
