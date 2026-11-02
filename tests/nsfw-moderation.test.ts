import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";
import {
  imageToDataUrl,
  moderationConfigured,
  runNsfwDetection,
  type SeeApiNsfwDependencies,
} from "../lib/moderation/seeapiNsfw.ts";
import { getDict, type Lang } from "../lib/i18n/dictionaries.ts";

const photo = { data: Buffer.from("fake-image-bytes"), contentType: "image/jpeg" };
const BASE_URL = "https://api.seeapi.com";

async function withKey<T>(fn: () => Promise<T>): Promise<T> {
  const prevKey = process.env.SEEAPI_API_KEY;
  const prevBase = process.env.SEEAPI_API_BASE_URL;
  process.env.SEEAPI_API_KEY = "sk_test_token_for_unit_tests";
  process.env.SEEAPI_API_BASE_URL = BASE_URL;
  try {
    return await fn();
  } finally {
    if (prevKey === undefined) delete process.env.SEEAPI_API_KEY;
    else process.env.SEEAPI_API_KEY = prevKey;
    if (prevBase === undefined) delete process.env.SEEAPI_API_BASE_URL;
    else process.env.SEEAPI_API_BASE_URL = prevBase;
  }
}

function response(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function inference(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "task_1",
    object: "inference",
    model: "nsfw-filter-2",
    endpoint: "image-moderation",
    provider: "seeapi",
    status: "processing",
    consumed_credits: 0,
    result: null,
    error: null,
    ...overrides,
  };
}

function depsFor(
  responses: Response[],
  opts: {
    observed?: Array<{ url: string; init?: RequestInit }>;
    sleeps?: number[];
    pollDelaysMs?: number[];
    sleep?: (ms: number) => Promise<void>;
    timeoutMs?: number;
    imageToDataUrl?: SeeApiNsfwDependencies["imageToDataUrl"];
  } = {}
): SeeApiNsfwDependencies {
  let index = 0;
  return {
    sleep: opts.sleep ?? (async (ms: number) => {
      opts.sleeps?.push(ms);
    }),
    pollDelaysMs: opts.pollDelaysMs ?? responses.slice(1).map(() => 0),
    timeoutMs: opts.timeoutMs,
    imageToDataUrl: opts.imageToDataUrl,
    fetch: async (url, init) => {
      opts.observed?.push({ url: String(url), init });
      const next = responses[index++];
      if (!next) throw new Error("unexpected fetch");
      return next;
    },
  };
}

test("JPEG/PNG are sent as base64 data URLs; WebP is converted to JPEG", async () => {
  assert.equal(
    await imageToDataUrl({ data: Buffer.from("abc"), contentType: "image/jpeg" }),
    "data:image/jpeg;base64,YWJj"
  );
  assert.equal(
    await imageToDataUrl({ data: Buffer.from([0x89, 0x50, 0x4e, 0x47]), contentType: "image/png" }),
    "data:image/png;base64,iVBORw=="
  );
  const webp = await sharp({ create: { width: 4, height: 4, channels: 3, background: { r: 10, g: 20, b: 30 } } })
    .webp()
    .toBuffer();
  const dataUrl = await imageToDataUrl({ data: webp, contentType: "image/webp" });
  assert.match(dataUrl, /^data:image\/jpeg;base64,/);
  assert.doesNotMatch(dataUrl, /image\/webp/);
});

test("accepted inference polls to a succeeded/normal result with the exact SeeAPI request", async () => {
  const observed: Array<{ url: string; init?: RequestInit }> = [];
  const outcome = await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor(
        [
          response(202, inference()),
          response(200, inference({
            status: "succeeded",
            consumed_credits: 0.2,
            result: { type: "json", data: { flagged: false, categories: { nsfw: [], special_care: [] } } },
          })),
        ],
        { observed }
      )
    )
  );
  assert.deepEqual(outcome, {
    verdict: "normal",
    provider: "seeapi",
    status: "succeeded",
    consumedCredits: 0.2,
  });

  assert.equal(observed.length, 2);
  assert.equal(observed[0].url, `${BASE_URL}/v1/inferences`);
  assert.equal(observed[0].init?.method, "POST");
  const headers = observed[0].init?.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer sk_test_token_for_unit_tests");
  assert.match(headers["Idempotency-Key"], /^pioneertemplate-nsfw-/);
  assert.equal(headers["Content-Type"], "application/json");
  const body = JSON.parse(String(observed[0].init?.body));
  assert.equal(body.model, "nsfw-filter-2");
  assert.equal(body.endpoint, "image-moderation");
  assert.equal(body.provider, "seeapi");
  assert.equal(body.input.threshold, 0.5);
  assert.equal(body.input.strict_special_care, true);
  assert.equal(body.input.image_url, "data:image/jpeg;base64,ZmFrZS1pbWFnZS1ieXRlcw==");

  assert.equal(observed[1].url, `${BASE_URL}/v1/inferences/task_1`);
  assert.equal(observed[1].init?.method, "GET");
});

test("each moderation attempt uses its own Idempotency-Key", async () => {
  const keys: string[] = [];
  const fetchFor = () => {
    let call = 0;
    return async (_url: unknown, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>;
      if (call === 0) keys.push(headers["Idempotency-Key"]);
      call += 1;
      if (call === 1) return response(202, inference());
      return response(200, inference({
        status: "succeeded",
        result: { type: "json", data: { flagged: false, categories: { nsfw: [], special_care: [] } } },
      }));
    };
  };
  await withKey(async () => {
    const deps = { sleep: async () => {}, pollDelaysMs: [0], imageToDataUrl: async () => "data:image/jpeg;base64,eA==" };
    assert.equal((await runNsfwDetection(photo, { ...deps, fetch: fetchFor() })).verdict, "normal");
    assert.equal((await runNsfwDetection(photo, { ...deps, fetch: fetchFor() })).verdict, "normal");
  });
  assert.equal(keys.length, 2);
  assert.match(keys[0], /^pioneertemplate-nsfw-/);
  assert.match(keys[1], /^pioneertemplate-nsfw-/);
  assert.notEqual(keys[0], keys[1]);
});

test("flagged=true blocks as nsfw", async () => {
  const outcome = await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor([
        response(202, inference()),
        response(200, inference({
          status: "succeeded",
          result: { type: "json", data: { flagged: true, categories: { nsfw: ["nudity"], special_care: [] } } },
        })),
      ])
    )
  );
  assert.equal(outcome.verdict, "nsfw");
});

test("terminal idempotent replay (200 succeeded) is accepted without polling", async () => {
  const outcome = await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor([
        response(200, inference({
          status: "succeeded",
          consumed_credits: 0.2,
          result: { type: "json", data: { flagged: false, categories: { nsfw: [], special_care: [] } } },
        })),
      ])
    )
  );
  assert.equal(outcome.verdict, "normal");
});

test("auth, rate limit and server failures fail closed", async () => {
  for (const [status, reason] of [
    [401, "AUTH_ERROR"],
    [403, "AUTH_ERROR"],
    [429, "RATE_LIMITED"],
    [402, "API_ERROR"],
    [500, "API_ERROR"],
    [503, "API_ERROR"],
  ] as const) {
    const outcome = await withKey(() =>
      runNsfwDetection(photo, depsFor([response(status, { detail: "redacted" })]))
    );
    assert.equal(outcome.verdict, "unavailable", `http ${status} must fail closed`);
    if (outcome.verdict === "unavailable") assert.equal(outcome.reason, reason);
  }
});

test("failed, canceled, refunded and expired tasks fail closed", async () => {
  for (const status of ["failed", "canceled", "refunded", "expired"]) {
    const outcome = await withKey(() =>
      runNsfwDetection(
        photo,
        depsFor([
          response(202, inference()),
          response(200, inference({ status, error: { code: "xx", message: "task failed" } })),
        ])
      )
    );
    assert.equal(outcome.verdict, "unavailable", `${status} must fail closed`);
    if (outcome.verdict === "unavailable") assert.equal(outcome.reason, "TASK_FAILED");
  }
});

test("malformed payloads, wrong model/endpoint and missing flags fail closed", async () => {
  const cases: Response[][] = [
    [new Response("not-json", { status: 202 })],
    [response(202, { id: "t", status: "processing" })], // wrong model/endpoint/provider
    [response(202, inference({ id: "" }))], // missing id
    [response(202, inference({ status: "missing_status" }))],
    [response(202, inference({ status: "succeeded", result: null }))], // no flagged
    [response(202, inference({ status: "succeeded", result: { type: "json", data: { flagged: "yes" } } }))],
  ];
  for (const [index, responses] of cases.entries()) {
    const outcome = await withKey(() => runNsfwDetection(photo, depsFor(responses)));
    assert.equal(outcome.verdict, "unavailable", `case ${index} must fail closed`);
    if (outcome.verdict === "unavailable") assert.equal(outcome.reason, "INVALID_RESPONSE");
  }
});

test("a changed task id during polling fails closed", async () => {
  const outcome = await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor([
        response(202, inference({ id: "expected" })),
        response(200, inference({ id: "different", status: "processing" })),
        response(200, inference({ id: "different", status: "processing" })),
        response(200, inference({ id: "different", status: "processing" })),
      ])
    )
  );
  assert.equal(outcome.verdict, "unavailable");
  if (outcome.verdict === "unavailable") assert.equal(outcome.reason, "INVALID_RESPONSE");
});

test("poll exhaustion and total timeout fail closed", async () => {
  const exhausted = await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor([
        response(202, inference()),
        response(200, inference({ status: "processing" })),
        response(200, inference({ status: "processing" })),
      ])
    )
  );
  assert.equal(exhausted.verdict, "unavailable");
  if (exhausted.verdict === "unavailable") assert.equal(exhausted.reason, "TIMEOUT");

  const timedOut = await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor([response(202, inference())], {
        pollDelaysMs: [0],
        timeoutMs: 10,
        sleep: () => new Promise((resolve) => setTimeout(resolve, 25)),
      })
    )
  );
  assert.equal(timedOut.verdict, "unavailable");
  if (timedOut.verdict === "unavailable") assert.equal(timedOut.reason, "TIMEOUT");
});

test("Retry-After from a response header is respected", async () => {
  const sleeps: number[] = [];
  await withKey(() =>
    runNsfwDetection(
      photo,
      depsFor(
        [
          response(202, inference(), { "Retry-After": "3" }),
          response(200, inference({ status: "succeeded", result: { type: "json", data: { flagged: false } } })),
        ],
        { sleeps }
      )
    )
  );
  assert.ok(sleeps.length >= 1);
  assert.equal(sleeps[0], 3000);
});

test("missing key fails closed without network access", async () => {
  const prevKey = process.env.SEEAPI_API_KEY;
  delete process.env.SEEAPI_API_KEY;
  try {
    assert.equal(moderationConfigured(), false);
    const outcome = await runNsfwDetection(photo, depsFor([]));
    assert.equal(outcome.verdict, "unavailable");
    if (outcome.verdict === "unavailable") assert.equal(outcome.reason, "NOT_CONFIGURED");
  } finally {
    if (prevKey === undefined) delete process.env.SEEAPI_API_KEY;
    else process.env.SEEAPI_API_KEY = prevKey;
  }
});

test("generation gate runs before upload, credit hold and Wan submission", async () => {
  const service = await readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8");
  const moderation = service.indexOf("runNsfwDetection(photo)");
  const idempotencyLookup = service.indexOf("store.findByIdempotencyKey");
  const upload = service.indexOf("putObject(");
  const hold = service.indexOf("holdCredits(input.userId");
  const providerCreate = service.indexOf("provider.createJob({");
  assert.ok(idempotencyLookup < moderation);
  assert.ok(moderation > -1 && moderation < upload);
  assert.ok(moderation < hold);
  assert.ok(moderation < providerCreate);
  assert.match(service, /IMAGE_NOT_ALLOWED/);
  assert.match(service, /MODERATION_UNAVAILABLE/);
});

test("photos are moderated sequentially while the Waffo prompt gate remains concurrent", async () => {
  const service = await readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8");
  assert.match(service, /Promise\.all\(\[/);
  assert.match(service, /for \(const photo of photos\)/);
  assert.match(service, /results\.push\(await runNsfwDetection\(photo\)\)/);
  assert.doesNotMatch(service, /Promise\.all\(photos\.map\(\(photo\) => runNsfwDetection\(photo\)\)\)/);
  assert.match(service, /runWaffoPromptScan\(promptToScan\)/);
  assert.doesNotMatch(service, /publicFigure|Rekognition|AWS_/i);
});

test("image moderation uses SeeAPI NSFW Filter 2.0 and drops Replicate env", async () => {
  const moderationSource = (await readFile(new URL("../lib/moderation/seeapiNsfw.ts", import.meta.url), "utf8")).toLowerCase();
  assert.equal(moderationSource.includes("replicate"), false);
  assert.match(moderationSource, /nsfw-filter-2/);
  assert.match(moderationSource, /image-moderation/);
  const envExample = await readFile(new URL("../.env.example", import.meta.url), "utf8");
  assert.doesNotMatch(envExample, /REPLICATE_API_TOKEN=/);
  assert.match(envExample, /SEEAPI_API_KEY=/);
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /nsfw-filter-2/);
});

test("all four languages keep NSFW and unavailable messages", () => {
  for (const lang of ["en", "es", "de", "it"] as Lang[]) {
    const dictionary = getDict(lang);
    assert.ok(dictionary.toolErrorNsfw.length > 10);
    assert.ok(dictionary.toolErrorModeration.length > 10);
  }
});