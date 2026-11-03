#!/usr/bin/env node
/**
 * One-off local Coffee Making SeeAPI generation.
 * Loads env from argv[2] (default /tmp/pioneertemplate-seeapi.env).
 * Does not print secrets.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { buildSeeApiRequestBody, getSeeApiGenerationId, mapSeeApiTask } from "../lib/providers/seeapiRequest.ts";

function loadEnvFile(path) {
  const text = readFileSync(path, "utf8");
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env) || !process.env[key]) process.env[key] = value;
  }
}

const envPath = process.argv[2] || "/tmp/pioneertemplate-seeapi.env";
loadEnvFile(envPath);

const apiKey = process.env.SEEAPI_API_KEY?.trim();
const baseUrl = (process.env.SEEAPI_API_BASE_URL?.trim() || "https://api.seeapi.com").replace(/\/$/, "");
const accountId = process.env.R2_ACCOUNT_ID?.trim();
const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
const bucket = process.env.R2_PRIVATE_BUCKET?.trim();
if (!apiKey) throw new Error("SEEAPI_API_KEY_MISSING");
if (!accountId || !accessKeyId || !secretAccessKey || !bucket) throw new Error("R2_NOT_CONFIGURED");

const coffee = generationTemplates.find((t) => t.id === "coffee-making-ai");
if (!coffee || coffee.display.publicPage === false) throw new Error("COFFEE_TEMPLATE_UNAVAILABLE");
const duration = coffee.durationSeconds[0];
const referenceRelative = coffee.referenceByDuration[duration];
if (!referenceRelative) throw new Error("REFERENCE_MISSING_IN_CONFIG");

// Character A = Image 1 = left = filename ending -1; Character B = -2
const imageA = "/Users/gaoheyang/Downloads/ChatGPT 图像 2026年10月30日 23_07_51-1.png";
const imageB = "/Users/gaoheyang/Downloads/ChatGPT 图像 2026年10月30日 23_07_53-2.png";

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
});

const PRIVATE_ROOT = "private/pioneertemplate";
const runId = new Date().toISOString().replace(/[:.]/g, "-");
const uploadPrefix = `uploads/local-coffee-making/${runId}`;

async function uploadImage(localPath, name) {
  const body = readFileSync(localPath);
  const key = `${PRIVATE_ROOT}/${uploadPrefix}/${name}`;
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: "image/png",
  }));
  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 7200 },
  );
  return { key, url, bytes: body.length };
}

async function signReference() {
  const key = `${PRIVATE_ROOT}/templates/${referenceRelative}`;
  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 7200 },
  );
  return { key, url };
}

async function seeApi(path, init) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    signal: AbortSignal.timeout(30_000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = payload?.error?.message || payload?.message || payload?.detail || `HTTP_${response.status}`;
    const err = new Error(typeof msg === "string" ? msg.slice(0, 300) : `SEEAPI_HTTP_${response.status}`);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }
  return payload;
}

const outDir = "/tmp/coffee-making-out";
mkdirSync(outDir, { recursive: true });

console.log(JSON.stringify({
  event: "start",
  baseUrl,
  duration,
  credits: duration * 10,
  imageA: basename(imageA),
  imageB: basename(imageB),
  reference: referenceRelative,
}));

const [a, b, reference] = await Promise.all([
  uploadImage(imageA, "character-a.png"),
  uploadImage(imageB, "character-b.png"),
  signReference(),
]);

console.log(JSON.stringify({
  event: "inputs_ready",
  characterABytes: a.bytes,
  characterBBytes: b.bytes,
  referenceKey: reference.key,
}));

const body = buildSeeApiRequestBody({
  template: {
    audio: coffee.audio,
    generationMode: coffee.generationMode,
    wan3Prompt: coffee.prompt,
    minPhotos: coffee.minPhotos,
    maxPhotos: coffee.maxPhotos,
  },
  imageUrls: [a.url, b.url],
  videoUrl: reference.url,
  duration,
  resolution: "720P",
  aspectRatio: "9:16",
});

const idempotencyKey = `local-coffee-making:${runId}:${randomUUID()}`;
const created = await seeApi("/v1/generations", {
  method: "POST",
  headers: { "Idempotency-Key": idempotencyKey },
  body: JSON.stringify(body),
});
const taskId = getSeeApiGenerationId(created, body.endpoint);
console.log(JSON.stringify({ event: "created", taskId, endpoint: body.endpoint, model: body.model }));

const started = Date.now();
let resultUrl = null;
while (Date.now() - started < 20 * 60 * 1000) {
  await new Promise((r) => setTimeout(r, 8000));
  const polled = await seeApi(`/v1/generations/${encodeURIComponent(taskId)}`, { method: "GET" });
  const mapped = mapSeeApiTask(polled);
  console.log(JSON.stringify({
    event: "poll",
    state: mapped.state,
    elapsedSec: Math.round((Date.now() - started) / 1000),
    usage: mapped.usage || null,
    errorCode: mapped.errorCode || null,
  }));
  if (mapped.state === "succeeded") {
    resultUrl = mapped.resultUrl;
    break;
  }
  if (mapped.state === "failed") {
    writeFileSync(join(outDir, "last-error.json"), JSON.stringify({ taskId, mapped, polled: { status: polled?.generation?.status } }, null, 2));
    throw new Error(mapped.errorCode || "SEEAPI_FAILED");
  }
}

if (!resultUrl) throw new Error("SEEAPI_TIMEOUT");

const videoRes = await fetch(resultUrl, { signal: AbortSignal.timeout(120_000) });
if (!videoRes.ok) throw new Error(`DOWNLOAD_HTTP_${videoRes.status}`);
const buf = Buffer.from(await videoRes.arrayBuffer());
const outPath = join(outDir, `coffee-making-${runId}.mp4`);
writeFileSync(outPath, buf);
const downloadCopy = `/Users/gaoheyang/Downloads/coffee-making-${runId}.mp4`;
writeFileSync(downloadCopy, buf);
console.log(JSON.stringify({
  event: "done",
  taskId,
  bytes: buf.length,
  outPath,
  downloadCopy,
}));
