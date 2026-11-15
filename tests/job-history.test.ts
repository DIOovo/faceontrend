import test from "node:test";
import assert from "node:assert/strict";
import { historyItem } from "../lib/jobs/history.ts";
import type { JobRecord } from "../lib/jobs/store.ts";

const job = {
  id: "job-1", templateId: "no-scrubs-ai", status: "succeeded", createdAt: "2026-11-15T00:00:00Z",
  quality: "720P", durationSeconds: 22, aspectRatio: "9:16", creditsCharged: 100, creditsRefunded: 0,
  resultAudioRef: "private/customer/result.mp4", photoStorageRef: "private/customer/photo.jpg",
  userId: "private-owner", providerTaskId: "private-provider-task", idempotencyKey: "private-key",
  providerUsage: { chargedUsd: 1 },
} as JobRecord;

test("history response never exposes private storage, provider or identity fields", () => {
  const result = historyItem(job);
  assert.equal(result.videoUrl, "/api/download/job-1?v=audio");
  const serialized = JSON.stringify(result);
  for (const privateValue of ["private/customer", "private-owner", "private-provider-task", "private-key", "chargedUsd"]) {
    assert.equal(serialized.includes(privateValue), false);
  }
});
test("unfinished and failed jobs never publish a result download", () => {
  for (const status of ["queued", "processing", "failed"] as const) {
    assert.equal(historyItem({ ...job, status }).videoUrl, null);
  }
  assert.equal(historyItem({ ...job, resultAudioRef: null }).videoUrl, null);
});
