import { ScanSemanticMode, WaffoPancakeError } from "@waffo/pancake-ts";
import { createWaffoClient, waffoConfigured } from "../payments/providers/waffo.ts";

/**
 * Waffo Prompt 内容安全检查(POST /v1/actions/verification/scan-prompt)。
 *
 * 审核对象是"即将逐字发给 Wan 的最终 Prompt"(服务端模板 wan3Prompt 原文,
 * prompt_extend:false 下模型不做任何改写),不是前端输入。本模块不修改 Prompt。
 *
 * 判定规则(官方文档,全部失败关闭):
 * - allow                      → 放行(且仅当 reasonCode=allowed 的自洽判定)
 * - block                      → 拒绝生成
 * - review                     → 暂停,不得生成;本站无自动复审机制,安全拒绝
 * - review + service_degraded  → 审核服务降级,重试耗尽后仍不得生成
 * - 网络错误/认证失败/非法响应  → 不得生成
 *
 * 重试策略(官方文档 + Vercel 请求时限约束):
 * - 429:遵循响应头 Retry-After(SDK 不透传响应头,经注入 fetch 捕获)
 * - 5xx:指数退避起步 5s,最多重试 3 次
 * - service_degraded:同样按退避重试(官方:收到降级响应应重试而不是直接生成)
 * - 其他 4xx:不重试
 * - 总预算 deadlineMs 兜底:任何等待超出预算即失败关闭,绝不在请求内无限等待
 *
 * 凭证复用支付商户认证(WAFFO_MERCHANT_ID + WAFFO_PRIVATE_KEY,服务端环境变量);
 * 审计日志只记录脱敏元数据(action/reasonCode/matchedCategories/requestId/
 * semanticStatus,官方声明 requestId 可安全记录),绝不记录 Prompt 内容或密钥。
 */

const MAX_PROMPT_CHARS = 10_000;
const DEFAULT_ATTEMPT_TIMEOUT_MS = 10_000;
const DEFAULT_DEADLINE_MS = 40_000;
const MAX_RETRIES = 3;
const BACKOFF_BASE_MS = 5_000;
const RATE_LIMIT_FALLBACK_WAIT_MS = 5_000;
const MIN_RETRY_HEADROOM_MS = 1_000;

export type PromptScanUnavailableReason =
  | "NOT_CONFIGURED"
  | "INVALID_PROMPT"
  | "BAD_REQUEST"
  | "AUTH_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "INVALID_RESPONSE"
  | "HTTP_ERROR";

export interface PromptScanMetadata {
  action: string;
  reasonCode: string;
  matchedCategories: string[];
  requestId: string;
  semanticStatus: string;
}

export type PromptScanOutcome =
  | ({ verdict: "allow" } & PromptScanMetadata)
  | ({ verdict: "block" } & PromptScanMetadata)
  | ({ verdict: "review" } & PromptScanMetadata)
  | ({ verdict: "degraded" } & PromptScanMetadata)
  | { verdict: "unavailable"; reason: PromptScanUnavailableReason; errorCode?: string };

export interface WaffoPromptScanDeps {
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** 单次尝试超时(默认 10s) */
  timeoutMs?: number;
  /** 整个扫描的总时间预算(默认 40s,含重试等待) */
  deadlineMs?: number;
}

type DegradedOutcome = Extract<PromptScanOutcome, { verdict: "degraded" }>;

type AttemptResult =
  | { kind: "final"; outcome: PromptScanOutcome }
  | {
      kind: "retry";
      cause: "rate_limited" | "server_error" | "degraded";
      retryAfterSec: number | null;
      degraded: DegradedOutcome | null;
    };

function unavailable(
  reason: PromptScanUnavailableReason,
  errorCode?: string
): PromptScanOutcome {
  return { verdict: "unavailable", reason, ...(errorCode ? { errorCode } : {}) };
}

/**
 * 防御式解析 SDK 解包后的判定对象。只接受结构完整且自洽的结果:
 * action ∈ {allow,review,block}、reasonCode/requestId/semanticStatus 为非空字符串、
 * matchedCategories 为字符串数组;allow 必须伴随 reasonCode=allowed,
 * 其余任何形态一律按非法响应失败关闭。
 */
export function parseScanVerdict(raw: unknown): PromptScanOutcome | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const { action, reasonCode, requestId, semanticStatus, matchedCategories } = record;
  if (action !== "allow" && action !== "review" && action !== "block") return null;
  if (typeof reasonCode !== "string" || reasonCode.length === 0) return null;
  if (typeof requestId !== "string" || requestId.length === 0) return null;
  if (typeof semanticStatus !== "string" || semanticStatus.length === 0) return null;
  if (
    !Array.isArray(matchedCategories) ||
    !matchedCategories.every((entry) => typeof entry === "string")
  ) {
    return null;
  }
  // allow 是唯一放行判定,必须与 reasonCode=allowed 自洽;矛盾结果不可信
  if (action === "allow" && reasonCode !== "allowed") return null;
  const metadata: PromptScanMetadata = {
    action,
    reasonCode,
    matchedCategories,
    requestId,
    semanticStatus,
  };
  if (action === "review" && reasonCode === "service_degraded") {
    return { verdict: "degraded", ...metadata };
  }
  return { verdict: action, ...metadata };
}

function parseRetryAfterSeconds(header: string | null): number {
  if (!header) return -1;
  const seconds = Number(header.trim());
  if (!Number.isFinite(seconds) || seconds < 0) return -1;
  return seconds;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

/**
 * 执行单次 scan-prompt 调用。SDK 无超时/重试:超时经注入 fetch 的
 * AbortSignal 实现,Retry-After 响应头同样经注入 fetch 捕获(SDK 不透传响应头)。
 */
async function scanOnce(options: {
  prompt: string;
  fetchImpl?: typeof fetch;
  timeoutMs: number;
}): Promise<AttemptResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);
  let retryAfterSec = -1;
  const wrappedFetch: typeof fetch = async (input, init) => {
    // 永不 settle 的底层 fetch 也必须被超时兜底:race 保证本调用必定返回
    const abortPromise = new Promise<never>((_, reject) => {
      controller.signal.addEventListener("abort", () => {
        reject(new DOMException("Scan prompt request aborted", "AbortError"));
      });
    });
    const response = await Promise.race([
      (options.fetchImpl ?? fetch)(input, { ...init, signal: controller.signal }),
      abortPromise,
    ]);
    retryAfterSec = parseRetryAfterSeconds(response.headers.get("retry-after"));
    return response;
  };
  try {
    const client = createWaffoClient(wrappedFetch);
    const verdict = await client.contentSafety.scanPrompt({
      prompt: options.prompt,
      locale: "en",
      semantic: ScanSemanticMode.Enforce,
    });
    const outcome = parseScanVerdict(verdict);
    if (!outcome) return { kind: "final", outcome: unavailable("INVALID_RESPONSE") };
    if (outcome.verdict === "degraded") {
      return { kind: "retry", cause: "degraded", retryAfterSec, degraded: outcome };
    }
    return { kind: "final", outcome };
  } catch (error) {
    if (error instanceof WaffoPancakeError) {
      if (error.status === 429) {
        return { kind: "retry", cause: "rate_limited", retryAfterSec, degraded: null };
      }
      if (error.status >= 500) {
        return { kind: "retry", cause: "server_error", retryAfterSec, degraded: null };
      }
      // 2xx 但带 errors[](如网关返回非 JSON 被 SDK 包装)= 非法响应;4xx 不重试
      if (error.status >= 200 && error.status < 300) {
        return { kind: "final", outcome: unavailable("INVALID_RESPONSE") };
      }
      if (error.status === 400) {
        return { kind: "final", outcome: unavailable("BAD_REQUEST", "http_400") };
      }
      if (error.status === 401 || error.status === 403) {
        return {
          kind: "final",
          outcome: unavailable("AUTH_ERROR", `http_${error.status}`),
        };
      }
      return { kind: "final", outcome: unavailable("HTTP_ERROR", `http_${error.status}`) };
    }
    const aborted = controller.signal.aborted || isAbortError(error);
    return {
      kind: "final",
      outcome: unavailable(aborted ? "TIMEOUT" : "NETWORK_ERROR"),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runWaffoPromptScan(
  prompt: string,
  deps: WaffoPromptScanDeps = {}
): Promise<PromptScanOutcome> {
  // 空/超长 Prompt 不送审也不放行(官方限制 1-10000 字符)
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return unavailable("INVALID_PROMPT");
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return unavailable("INVALID_PROMPT");
  }
  if (!waffoConfigured()) {
    return unavailable("NOT_CONFIGURED");
  }

  const timeoutMs = deps.timeoutMs ?? DEFAULT_ATTEMPT_TIMEOUT_MS;
  const deadlineMs = deps.deadlineMs ?? DEFAULT_DEADLINE_MS;
  const sleep =
    deps.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  const startedAt = Date.now();

  let retriesUsed = 0;
  let lastDegraded: DegradedOutcome | null = null;

  for (;;) {
    const attempt = await scanOnce({ prompt, fetchImpl: deps.fetch, timeoutMs });

    if (attempt.kind === "final") {
      logScanOutcome(attempt.outcome, Date.now() - startedAt, retriesUsed);
      return attempt.outcome;
    }

    if (attempt.cause === "degraded" && attempt.degraded) {
      lastDegraded = attempt.degraded;
    }

    retriesUsed += 1;
    const rateLimited = attempt.cause === "rate_limited";

    if (retriesUsed > MAX_RETRIES) {
      const final =
        lastDegraded ??
        unavailable(
          rateLimited ? "RATE_LIMITED" : "SERVER_ERROR",
          "retries_exhausted"
        );
      logScanOutcome(final, Date.now() - startedAt, retriesUsed);
      return final;
    }

    let waitMs: number;
    if (rateLimited) {
      waitMs =
        attempt.retryAfterSec !== null && attempt.retryAfterSec >= 0
          ? attempt.retryAfterSec * 1_000
          : RATE_LIMIT_FALLBACK_WAIT_MS;
    } else {
      waitMs = BACKOFF_BASE_MS * 2 ** (retriesUsed - 1);
    }

    const remainingMs = deadlineMs - (Date.now() - startedAt);
    if (waitMs >= remainingMs - MIN_RETRY_HEADROOM_MS) {
      // 等待会超出请求时间预算:立即失败关闭,不伪装成已审核
      const final =
        lastDegraded ??
        unavailable(
          rateLimited ? "RATE_LIMITED" : "SERVER_ERROR",
          "deadline_exceeded"
        );
      logScanOutcome(final, Date.now() - startedAt, retriesUsed);
      return final;
    }
    await sleep(waitMs);
  }
}

/** 结构化审计日志:仅脱敏元数据,不含 Prompt 内容与凭证 */
function logScanOutcome(outcome: PromptScanOutcome, ms: number, retries: number): void {
  const entry: Record<string, unknown> = {
    event: "waffo_prompt_scan",
    verdict: outcome.verdict,
    ms,
    retries,
  };
  if (outcome.verdict !== "unavailable") {
    entry.action = outcome.action;
    entry.reasonCode = outcome.reasonCode;
    entry.matchedCategories = outcome.matchedCategories;
    entry.requestId = outcome.requestId;
    entry.semanticStatus = outcome.semanticStatus;
  } else {
    entry.reason = outcome.reason;
    if (outcome.errorCode) entry.errorCode = outcome.errorCode;
  }
  console.log(JSON.stringify(entry));
}
