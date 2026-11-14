import { createHash } from "node:crypto";

export interface AnalyticsEvent {
  name: string; id: string; user_id?: string; visitor_id?: string;
  revenue?: number; currency?: string; ts?: number;
  props?: Record<string, string | number | boolean>;
}

export function analyticsId(kind: string, ...parts: string[]) {
  const prefix = kind.replace(/[^a-z0-9_-]/gi, "").slice(0, 20) || "event";
  return `${prefix}-${createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 63 - prefix.length)}`;
}

// Neither the signed guest cookie nor its session hash leaves the backend.
export function guestAnalyticsId(sessionHash: string) { return analyticsId("guest", sessionHash); }
export function validVisitorId(value: unknown): string | undefined {
  return typeof value === "string" && /^[A-Za-z0-9_-]{4,128}$/.test(value) ? value : undefined;
}

export function excludedAnalyticsUser(userId: string, email: string | null | undefined, config: {
  emails?: string; ids?: string;
}) {
  const emails = (config.emails ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const ids = (config.ids ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const normalized = email?.trim().toLowerCase() ?? "";
  return ids.includes(userId) || emails.includes(normalized) || /^(e2e|test)\+/.test(normalized)
    || userId === "local-dev" || userId === "00000000-0000-4000-8000-00000000b47d";
}

export function purchaseEvent(input: {
  orderId: string; userId: string; visitorId?: string; amountCents: number;
  currency: string; productKey: string; provider?: string; purchaseMode: "one_time" | "credits";
}): AnalyticsEvent | null {
  if (!input.orderId || !input.userId || !Number.isSafeInteger(input.amountCents)
    || input.amountCents <= 0 || !/^[A-Z]{3}$/.test(input.currency)) return null;
  return {
    name: "purchase", id: analyticsId("payment", input.provider ?? "waffo", input.orderId),
    user_id: input.userId, visitor_id: validVisitorId(input.visitorId),
    revenue: input.amountCents / currencyScale(input.currency), currency: input.currency,
    props: { product_key: input.productKey, purchase_mode: input.purchaseMode, revenue_basis: "gross_paid" },
  };
}

export function generationEvent(input: {
  id: string; userId: string; phase: "generation_started" | "generation_succeeded" | "generation_failed";
  template: string; purchaseMode: "one_time" | "credits"; mock: boolean;
  errorCode?: string; refundedCredits?: boolean;
}): AnalyticsEvent | null {
  if (input.mock || !input.userId) return null;
  const errorCode = input.errorCode && /^[A-Z][A-Z0-9_]{0,79}$/.test(input.errorCode) ? input.errorCode : "PROVIDER_FAILED";
  return {
    name: input.phase, id: analyticsId(input.phase, input.id), user_id: input.userId,
    props: {
      template: input.template, purchase_mode: input.purchaseMode,
      ...(input.phase === "generation_failed" ? { error_code: errorCode, credits_refunded: input.refundedCredits === true } : {}),
    },
  };
}

export async function deliverAnalyticsEvent(event: AnalyticsEvent, config: {
  site: string; token: string; fetcher?: typeof fetch;
}): Promise<boolean> {
  const fetcher = config.fetcher ?? fetch;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetcher(`https://api.pvuv.ai/v1/sites/${config.site}/events`, {
        method: "POST", headers: { authorization: `Bearer ${config.token}`, "content-type": "application/json" },
        body: JSON.stringify({ events: [event] }), cache: "no-store", signal: AbortSignal.timeout(1500),
      });
      if (response.ok) {
        const result = await response.json() as { accepted?: number; duplicate?: number; rejected?: unknown[] };
        if ((result.accepted ?? 0) + (result.duplicate ?? 0) > 0 && !result.rejected?.length) return true;
      }
      if (response.status >= 400 && response.status < 500 && response.status !== 429) return false;
    } catch { /* Retry the same event id; never let analytics fail fulfillment. */ }
  }
  return false;
}

export function currencyScale(currency: string): number {
  return 10 ** (new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2);
}
