import assert from "node:assert/strict";
import test from "node:test";
import { analyticsId, currencyScale, deliverAnalyticsEvent, excludedAnalyticsUser, generationEvent, guestAnalyticsId, purchaseEvent, validVisitorId } from "../lib/analytics/pvuv-core.ts";
import { fulfillDodoEventUsing, type DodoDependencies } from "../lib/payments/dodoFulfillmentCore.ts";
import type { DodoPayment } from "../lib/payments/dodoValidation.ts";

const base = { orderId: "order", userId: "user", amountCents: 259900, currency: "INR", productKey: "starter", purchaseMode: "credits" as const, provider: "dodo" };
test("actual customer money keeps its original currency, including zero and three decimal units", () => {
  assert.equal(purchaseEvent(base)?.revenue, 2599);
  assert.equal(purchaseEvent({ ...base, currency: "JPY", amountCents: 980 })?.revenue, 980);
  assert.equal(purchaseEvent({ ...base, currency: "KWD", amountCents: 1250 })?.revenue, 1.25);
  assert.equal(currencyScale("USD"), 100);
  for (const amountCents of [NaN, 0, -1, 3.3]) assert.equal(purchaseEvent({ ...base, amountCents }), null);
});
test("deduplication is stable across deliveries, bounded to 64 chars, and distinct for phases and providers", () => {
  assert.equal(purchaseEvent(base)?.id, purchaseEvent({ ...base })?.id);
  assert.notEqual(purchaseEvent(base)?.id, purchaseEvent({ ...base, provider: "waffo" })?.id);
  for (const kind of ["generation_succeeded", "x".repeat(80), ""]) assert.equal(analyticsId(kind, "job").length, 64);
  assert.notEqual(analyticsId("generation_started", "job"), analyticsId("generation_succeeded", "job"));
  assert.equal(guestAnalyticsId("secret"), guestAnalyticsId("secret"));
  assert.equal(guestAnalyticsId("secret").includes("secret"), false);
});
test("mock generations and invalid visitors are excluded; credit returns never claim cash refunds", () => {
  const input = { id: "job", userId: "user", phase: "generation_failed" as const, template: "template", purchaseMode: "credits" as const, mock: true, refundedCredits: true };
  assert.equal(generationEvent(input), null);
  const event = generationEvent({ ...input, mock: false, errorCode: "private provider URL" });
  assert.equal(event?.props?.credits_refunded, true);
  assert.equal(event?.props?.error_code, "PROVIDER_FAILED");
  assert.equal(event?.revenue, undefined);
  assert.equal(validVisitorId("bad value!"), undefined);
  assert.equal(excludedAnalyticsUser("id", "ADMIN@EXAMPLE.COM", { emails: "admin@example.com" }), true);
});
test("delivery retries the same ID, accepts deduplication and isolates authentication/network failures", async () => {
  const bodies: string[] = [];
  assert.equal(await deliverAnalyticsEvent(purchaseEvent(base)!, { site: "aeRZ76C4", token: "test", fetcher: async (_, init) => { bodies.push(String(init?.body)); return bodies.length === 1 ? new Response("", { status: 503 }) : Response.json({ duplicate: 1, rejected: [] }); } }), true);
  assert.equal(bodies[0], bodies[1]);
  let attempts = 0;
  assert.equal(await deliverAnalyticsEvent(purchaseEvent(base)!, { site: "aeRZ76C4", token: "test", fetcher: async () => { attempts++; return new Response("", { status: 401 }); } }), false);
  assert.equal(attempts, 1);
  assert.equal(await deliverAnalyticsEvent(purchaseEvent(base)!, { site: "aeRZ76C4", token: "test", fetcher: async () => { throw new Error("offline"); } }), false);
});

const order = { id: "00000000-0000-4000-8000-000000000001", product_id: "dodo:p1", user_id: "user", plan_id: "starter", currency: "USD", amount_cents: 2990, status: "pending", gateway_order_id: JSON.stringify({ provider: "dodo", sessionId: "cs1" }) };
const payment: DodoPayment = { payment_id: "pay1", business_id: "business", status: "succeeded", checkout_session_id: "cs1", product_cart: [{ product_id: "p1", quantity: 1 }], currency: "INR", total_amount: 259900, settlement_currency: "EUR", settlement_amount: 2790, metadata: { site_id: "faceontrend", payment_provider: "dodo", order_id: order.id, owner_id: "user", product_key: "starter", purchase_mode: "credits", base_currency: "USD", base_amount_cents: "2990", pvuv_visitor_id: "visitor1" } };
function setup(options: { commitFails?: boolean; wrongAmount?: boolean; analyticsFails?: boolean } = {}) {
  const calls: string[] = [];
  const deps: DodoDependencies = {
    client: { payments: { retrieve: async () => payment }, refunds: { retrieve: async () => ({ status: "succeeded", payment_id: "pay1", business_id: "business" }) } },
    transaction: async work => { await work(async sql => { calls.push(sql); return { rows: sql.startsWith("select *") ? [{ ...order, amount_cents: options.wrongAmount ? 1 : 2990 }] : [] }; }); if (options.commitFails) throw new Error("commit failed"); calls.push("committed"); },
    onCommitted: async (_, p) => { calls.push("analytics"); assert.equal(p.total_amount, 259900); assert.equal(p.currency, "INR"); if (options.analyticsFails) throw new Error("collector offline"); },
  };
  return { deps, calls, run: () => fulfillDodoEventUsing({ type: "payment.succeeded", business_id: "business", data: payment }, "delivery1", deps) };
}
test("Dodo reports validated customer money only after transaction commit", async () => {
  const { run, calls } = setup(); await run();
  assert.equal(calls.at(-2), "committed"); assert.equal(calls.at(-1), "analytics");
});
test("failed validation and failed commit cannot create payment conversions", async () => {
  for (const options of [{ wrongAmount: true }, { commitFails: true }]) {
    const { run, calls } = setup(options); await assert.rejects(run()); assert.equal(calls.includes("analytics"), false);
  }
});
test("collector outages never turn committed payments into fulfillment failures", async () => {
  const { run, calls } = setup({ analyticsFails: true }); await assert.doesNotReject(run()); assert.equal(calls.includes("committed"), true);
});
