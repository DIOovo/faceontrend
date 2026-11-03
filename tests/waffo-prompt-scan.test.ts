import assert from "node:assert/strict";
import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  parseScanVerdict,
  runWaffoPromptScan,
  type WaffoPromptScanDeps,
} from "../lib/moderation/waffoPromptScan.ts";
import { getDict, type Lang } from "../lib/i18n/dictionaries.ts";

// ---- parseScanVerdict:只接受结构完整且自洽的判定 ----

const allowVerdict = {
  action: "allow",
  reasonCode: "allowed",
  matchedCategories: [],
  requestId: "req_000001",
  semanticStatus: "scored",
};

const blockVerdict = {
  action: "block",
  reasonCode: "restricted_content",
  matchedCategories: ["sexual", "violence"],
  requestId: "req_000002",
  semanticStatus: "skipped_rules_block",
};

const reviewVerdict = {
  action: "review",
  reasonCode: "review_required",
  matchedCategories: ["hate_speech"],
  requestId: "req_000003",
  semanticStatus: "scored",
};

const degradedVerdict = {
  action: "review",
  reasonCode: "service_degraded",
  matchedCategories: [],
  requestId: "req_000004",
  semanticStatus: "provider_error",
};

test("parseScanVerdict: allow/block/review preserve metadata", () => {
  assert.deepEqual(parseScanVerdict(allowVerdict), {
    verdict: "allow",
    ...allowVerdict,
  });
  assert.deepEqual(parseScanVerdict(blockVerdict), {
    verdict: "block",
    ...blockVerdict,
  });
  assert.deepEqual(parseScanVerdict(reviewVerdict), {
    verdict: "review",
    ...reviewVerdict,
  });
});

test("parseScanVerdict: review + service_degraded maps to degraded verdict", () => {
  assert.deepEqual(parseScanVerdict(degradedVerdict), {
    verdict: "degraded",
    ...degradedVerdict,
  });
});

test("parseScanVerdict: malformed and inconsistent payloads fail closed (null)", () => {
  const malformed = [
    null,
    undefined,
    "allow",
    [],
    {},
    { ...allowVerdict, action: "warning" },
    { ...allowVerdict, action: null },
    { ...allowVerdict, reasonCode: "" },
    { ...allowVerdict, requestId: "" },
    { ...allowVerdict, semanticStatus: "" },
    { ...allowVerdict, matchedCategories: "sexual" },
    { ...allowVerdict, matchedCategories: [1, 2] },
    // allow 但 reasonCode 非 allowed:矛盾判定不可信
    { ...allowVerdict, reasonCode: "restricted_content" },
    { ...blockVerdict, matchedCategories: null },
  ];
  for (const payload of malformed) {
    assert.equal(parseScanVerdict(payload), null);
  }
});

// ---- runWaffoPromptScan:注入 fetch + 商户凭证环境变量 ----

const PROMPT = "Street basketball freestyle highlight reel, dynamic camera moves.";

// 模块级生成一次测试 RSA 私钥(签名在本地完成,注入 fetch 后无真实网络)
const TEST_PRIVATE_KEY_PEM = crypto
  .generateKeyPairSync("rsa", { modulusLength: 2048 })
  .privateKey.export({ type: "pkcs8", format: "pem" })
  .toString();

async function withWaffoEnv<T>(mode: "set" | "unset", fn: () => Promise<T>): Promise<T> {
  const prevId = process.env.WAFFO_MERCHANT_ID;
  const prevKey = process.env.WAFFO_PRIVATE_KEY;
  if (mode === "set") {
    process.env.WAFFO_MERCHANT_ID = "MER_testmerchant0000000000";
    process.env.WAFFO_PRIVATE_KEY = TEST_PRIVATE_KEY_PEM;
  } else {
    delete process.env.WAFFO_MERCHANT_ID;
    delete process.env.WAFFO_PRIVATE_KEY;
  }
  try {
    return await fn();
  } finally {
    if (prevId === undefined) delete process.env.WAFFO_MERCHANT_ID;
    else process.env.WAFFO_MERCHANT_ID = prevId;
    if (prevKey === undefined) delete process.env.WAFFO_PRIVATE_KEY;
    else process.env.WAFFO_PRIVATE_KEY = prevKey;
  }
}

/** 原始 HTTP 信封:mock 必须在 HTTP 层返回 {data:...},SDK 才会解包出判定对象 */
function envelope(
  status: number,
  data: unknown,
  options?: { errors?: unknown[]; headers?: Record<string, string> }
): Response {
  const body = { data, ...(options?.errors ? { errors: options.errors } : {}) };
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
  });
}

function nonJson(status: number): Response {
  return new Response("<html>gateway error</html>", {
    status,
    headers: { "Content-Type": "text/html" },
  });
}

interface ObservedCall {
  url: unknown;
  init: RequestInit;
}

function scanDeps(
  responses: Response[],
  observed?: ObservedCall[],
  sleeps?: number[]
): WaffoPromptScanDeps {
  let index = 0;
  return {
    fetch: async (url: unknown, init?: RequestInit) => {
      observed?.push({ url, init: init ?? {} });
      const next = responses[index++];
      if (!next) throw new Error("unexpected fetch call");
      return next;
    },
    sleep: async (ms: number) => {
      sleeps?.push(ms);
    },
    timeoutMs: 250,
    deadlineMs: 120_000,
  };
}

test("allow: SDK unwraps the raw HTTP envelope; request carries locale=en, semantic=enforce", async () => {
  await withWaffoEnv("set", async () => {
    const observed: ObservedCall[] = [];
    const sleeps: number[] = [];
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps([envelope(200, allowVerdict)], observed, sleeps)
    );
    assert.deepEqual(outcome, { verdict: "allow", ...allowVerdict });
    assert.equal(sleeps.length, 0);
    assert.equal(observed.length, 1);
    // 注入 fetch 看到的是原始 HTTP 调用(带商户签名头),响应是 {data:{...}} 信封
    assert.match(String(observed[0].url), /\/v1\/actions\/verification\/scan-prompt$/);
    assert.equal(observed[0].init.method, "POST");
    // SDK 以普通对象传商户签名头(非 Headers 实例)
    const headers = observed[0].init.headers as Record<string, string>;
    assert.equal(headers["X-Merchant-Id"], "MER_testmerchant0000000000");
    assert.ok(headers["X-Signature"]);
    assert.deepEqual(JSON.parse(String(observed[0].init.body)), {
      prompt: PROMPT,
      locale: "en",
      semantic: "enforce",
    });
  });
});

test("block: verdict and matched categories are preserved", async () => {
  await withWaffoEnv("set", async () => {
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps([envelope(200, blockVerdict)])
    );
    assert.deepEqual(outcome, { verdict: "block", ...blockVerdict });
  });
});

test("review: held for review, never treated as allow", async () => {
  await withWaffoEnv("set", async () => {
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps([envelope(200, reviewVerdict)])
    );
    assert.equal(outcome.verdict, "review");
  });
});

test("service_degraded is retried with 5s backoff; a later allow wins", async () => {
  await withWaffoEnv("set", async () => {
    const sleeps: number[] = [];
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps(
        [envelope(200, degradedVerdict), envelope(200, allowVerdict)],
        undefined,
        sleeps
      )
    );
    assert.equal(outcome.verdict, "allow");
    assert.deepEqual(sleeps, [5_000]);
  });
});

test("service_degraded retries exhausted returns degraded metadata, never allow", async () => {
  await withWaffoEnv("set", async () => {
    const sleeps: number[] = [];
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps(
        [
          envelope(200, degradedVerdict),
          envelope(200, degradedVerdict),
          envelope(200, degradedVerdict),
          envelope(200, degradedVerdict),
        ],
        undefined,
        sleeps
      )
    );
    assert.equal(outcome.verdict, "degraded");
    assert.deepEqual(outcome, { verdict: "degraded", ...degradedVerdict });
    assert.deepEqual(sleeps, [5_000, 10_000, 20_000]);
  });
});

test("429 honors Retry-After then succeeds on the retry", async () => {
  await withWaffoEnv("set", async () => {
    const observed: ObservedCall[] = [];
    const sleeps: number[] = [];
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps(
        [
          envelope(429, null, {
            errors: [{ message: "rate limited", layer: "gateway" }],
            headers: { "Retry-After": "2" },
          }),
          envelope(200, allowVerdict),
        ],
        observed,
        sleeps
      )
    );
    assert.equal(outcome.verdict, "allow");
    assert.deepEqual(sleeps, [2_000]);
    assert.equal(observed.length, 2);
  });
});

test("429 without Retry-After falls back to 5s wait and fails closed when exhausted", async () => {
  await withWaffoEnv("set", async () => {
    const sleeps: number[] = [];
    const rateLimited = () =>
      envelope(429, null, { errors: [{ message: "rate limited", layer: "gateway" }] });
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps([rateLimited(), rateLimited(), rateLimited(), rateLimited()], undefined, sleeps)
    );
    assert.deepEqual(outcome, {
      verdict: "unavailable",
      reason: "RATE_LIMITED",
      errorCode: "retries_exhausted",
    });
    assert.deepEqual(sleeps, [5_000, 5_000, 5_000]);
  });
});

test("5xx retries with exponential backoff (5s/10s/20s) then fails closed", async () => {
  await withWaffoEnv("set", async () => {
    const observed: ObservedCall[] = [];
    const sleeps: number[] = [];
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps([nonJson(500), nonJson(500), nonJson(500), nonJson(500)], observed, sleeps)
    );
    assert.deepEqual(outcome, {
      verdict: "unavailable",
      reason: "SERVER_ERROR",
      errorCode: "retries_exhausted",
    });
    assert.equal(observed.length, 4);
    assert.deepEqual(sleeps, [5_000, 10_000, 20_000]);
  });
});

test("400 and 401 are final: no retry, classified as BAD_REQUEST / AUTH_ERROR", async () => {
  await withWaffoEnv("set", async () => {
    const observed: ObservedCall[] = [];
    const sleeps: number[] = [];
    const badRequest = await runWaffoPromptScan(
      PROMPT,
      scanDeps(
        [envelope(400, null, { errors: [{ message: "invalid prompt", layer: "api" }] })],
        observed,
        sleeps
      )
    );
    assert.deepEqual(badRequest, {
      verdict: "unavailable",
      reason: "BAD_REQUEST",
      errorCode: "http_400",
    });
    const authError = await runWaffoPromptScan(
      PROMPT,
      scanDeps(
        [envelope(401, null, { errors: [{ message: "unauthorized", layer: "api" }] })],
        observed,
        sleeps
      )
    );
    assert.deepEqual(authError, {
      verdict: "unavailable",
      reason: "AUTH_ERROR",
      errorCode: "http_401",
    });
    assert.equal(observed.length, 2);
    assert.equal(sleeps.length, 0);
  });
});

test("2xx with non-JSON body or incomplete verdict fails closed as INVALID_RESPONSE", async () => {
  await withWaffoEnv("set", async () => {
    const nonJsonOutcome = await runWaffoPromptScan(PROMPT, scanDeps([nonJson(200)]));
    assert.deepEqual(nonJsonOutcome, { verdict: "unavailable", reason: "INVALID_RESPONSE" });
    const incomplete = await runWaffoPromptScan(
      PROMPT,
      scanDeps([envelope(200, { action: "allow", requestId: "req_1" })])
    );
    assert.deepEqual(incomplete, { verdict: "unavailable", reason: "INVALID_RESPONSE" });
    const emptyData = await runWaffoPromptScan(PROMPT, scanDeps([envelope(200, null)]));
    assert.deepEqual(emptyData, { verdict: "unavailable", reason: "INVALID_RESPONSE" });
  });
});

test("network error and never-settling fetch fail closed (NETWORK_ERROR / TIMEOUT)", async () => {
  await withWaffoEnv("set", async () => {
    const networkOutcome = await runWaffoPromptScan(PROMPT, {
      fetch: () => {
        throw new TypeError("fetch failed");
      },
      timeoutMs: 250,
      deadlineMs: 5_000,
    });
    assert.deepEqual(networkOutcome, { verdict: "unavailable", reason: "NETWORK_ERROR" });

    const timeoutOutcome = await runWaffoPromptScan(PROMPT, {
      fetch: () => new Promise<Response>(() => {}),
      timeoutMs: 100,
      deadlineMs: 5_000,
    });
    assert.deepEqual(timeoutOutcome, { verdict: "unavailable", reason: "TIMEOUT" });
  });
});

test("deadline budget stops retry waits instead of blocking the request forever", async () => {
  await withWaffoEnv("set", async () => {
    const observed: ObservedCall[] = [];
    const sleeps: number[] = [];
    const outcome = await runWaffoPromptScan(
      PROMPT,
      {
        ...scanDeps(
          [
            envelope(429, null, {
              errors: [{ message: "rate limited", layer: "gateway" }],
              headers: { "Retry-After": "30" },
            }),
          ],
          observed,
          sleeps
        ),
        deadlineMs: 5_000,
      }
    );
    assert.deepEqual(outcome, {
      verdict: "unavailable",
      reason: "RATE_LIMITED",
      errorCode: "deadline_exceeded",
    });
    assert.equal(observed.length, 1);
    assert.equal(sleeps.length, 0);
  });
});

test("missing merchant credentials: NOT_CONFIGURED without any HTTP call", async () => {
  await withWaffoEnv("unset", async () => {
    const outcome = await runWaffoPromptScan(
      PROMPT,
      scanDeps([
        envelope(200, allowVerdict, { headers: { "X-Should-Not-Be-Called": "1" } }),
      ])
    );
    // 凭证缺失时在 fetch 之前就返回,信封响应永远不会被消费
    assert.deepEqual(outcome, { verdict: "unavailable", reason: "NOT_CONFIGURED" });
  });
});

test("empty/whitespace/over-length prompts are rejected before any scan", async () => {
  await withWaffoEnv("set", async () => {
    for (const badPrompt of ["", "   \n\t ", "x".repeat(10_001)]) {
      const outcome = await runWaffoPromptScan(
        badPrompt,
        scanDeps([envelope(200, allowVerdict)])
      );
      assert.deepEqual(outcome, { verdict: "unavailable", reason: "INVALID_PROMPT" });
    }
  });
});

// ---- 生成链路:Prompt 门必须先于任何费用与副作用(源码级断言) ----

async function readSource(rel: string): Promise<string> {
  return readFile(new URL(`../${rel}`, import.meta.url), "utf8");
}

test("generation service: prompt scan precedes upload, credit hold and provider job creation", async () => {
  const service = await readSource("lib/jobs/service.ts");
  const mockGate = service.indexOf("if (!provider.mock)");
  const promptScan = service.indexOf("runWaffoPromptScan(promptToScan)");
  const upload = service.indexOf("putObject(");
  const hold = service.indexOf("holdCredits(");
  const insert = service.indexOf("store.insert(");
  const create = service.indexOf("provider.createJob(");
  assert.ok(mockGate > -1, "moderation gate lives inside the non-mock branch");
  assert.ok(promptScan > mockGate, "prompt scan must sit inside the moderation gate");
  assert.ok(upload > promptScan, "prompt scan must precede image upload");
  assert.ok(hold > promptScan, "prompt scan must precede credit hold");
  assert.ok(insert > promptScan, "prompt scan must precede generation job insertion");
  assert.ok(create > promptScan, "prompt scan must precede provider job creation");
});

test("one-time upload scans the prompt before storing photos or reserving the entitlement", async () => {
  const upload = await readSource("lib/one-time/upload.ts");
  const finalPrompt = upload.indexOf("const promptToScan =");
  const promptScan = upload.indexOf("runWaffoPromptScan(promptToScan)");
  const storePhoto = upload.indexOf("putObject(");
  const reserve = upload.indexOf("startOneTimeGeneration(");
  assert.ok(finalPrompt > -1 && finalPrompt < promptScan, "one-time flow must build the provider-specific final prompt");
  assert.ok(promptScan > -1, "one-time flow must scan the final prompt");
  assert.ok(storePhoto > promptScan, "prompt scan must precede private photo storage");
  assert.ok(reserve > promptScan, "prompt scan must precede entitlement reservation and job creation");
});

test("generation service: scans the actual template prompt and fails closed on every non-allow verdict", async () => {
  const service = await readSource("lib/jobs/service.ts");
  // 审核对象是发给 Wan 的最终 Prompt 原文(服务端模板),不是前端输入
  assert.match(service, /getFinalWan3Prompt\(template, photos\.length\)/);
  // block / review(无自动复审,安全暂停)/ degraded+unavailable / 模板不可扫描
  assert.match(service, /PROMPT_NOT_ALLOWED/);
  assert.match(service, /PROMPT_REVIEW_REQUIRED/);
  assert.match(service, /MODERATION_UNAVAILABLE", 503/);
  // 不修改 wan3Prompt 原文、不改 prompt_extend
  const provider = await readSource("lib/providers/wan3Video.provider.ts");
  const request = await readSource("lib/providers/wan3Request.ts");
  assert.match(request, /prompt_extend: input\.template\.promptExtend/);
  assert.doesNotMatch(provider, /runWaffoPromptScan/);
});

test("generator maps prompt-gate errors to localized copy in all four languages", async () => {
  const tool = await readSource("components/generator/GeneratorTool.tsx");
  assert.match(tool, /PROMPT_NOT_ALLOWED/);
  assert.match(tool, /PROMPT_REVIEW_REQUIRED/);
  for (const lang of ["en", "es", "de", "it"] as Lang[]) {
    const dict = getDict(lang);
    assert.ok(dict.toolErrorPrompt.length > 0, `${lang} toolErrorPrompt`);
    assert.ok(dict.toolErrorPromptReview.length > 0, `${lang} toolErrorPromptReview`);
  }
});

test("traffic-observation switches are not enabled by code", async () => {
  const service = await readSource("lib/jobs/service.ts");
  assert.doesNotMatch(service, /GENERATION_PUBLIC_ENABLED\s*=\s*"?true"?/);
  assert.doesNotMatch(service, /CREDIT_PURCHASES_ENABLED\s*=\s*"?true"?/);
});
