import DodoPayments from "dodopayments";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHmac, randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { DODO_LIVE_PRODUCTS, paymentProductSnapshot, selectedPaymentProvider } from "../lib/payments/paymentProvider.ts";
import { validateDodoPayment, type DodoPayment, type DodoOrderSnapshot } from "../lib/payments/dodoValidation.ts";
import { fulfillDodoEventUsing, type DodoExecutor } from "../lib/payments/dodoFulfillmentCore.ts";
import { createDodoLiveCheckout, verifyDodoLiveProduct, verifyDodoLiveWebhook } from "../lib/payments/providers/dodoLive.ts";
import { resolveCatalogProduct } from "../lib/payments/catalog.ts";

const product = DODO_LIVE_PRODUCTS.starter;
const order: DodoOrderSnapshot = { id: randomUUID(), productId: paymentProductSnapshot("dodo", product.productId), productKey: "starter", owner: "user-1", amountCents: 2990, currency: "USD", oneTime: false, gateway: JSON.stringify({ provider: "dodo", sessionId: "cs_1" }) };
const payment = (): DodoPayment => ({ payment_id: "pay_1", checkout_session_id: "cs_1", business_id: "bus_1", status: "succeeded", currency: "INR", total_amount: 259900, tax: 0, settlement_currency: "USD", settlement_amount: 2974, settlement_tax: 0, product_cart: [{ product_id: product.productId, quantity: 1 }], metadata: { site_id: "faceontrend", payment_provider: "dodo", order_id: order.id, owner_id: order.owner, product_key: "starter", purchase_mode: "credits", base_currency: "USD", base_amount_cents: "2990" } });

test("adaptive/charm money is independently validated without equating INR or settlement to USD catalog price", () => {
  assert.equal(validateDodoPayment(order, payment()).totalAmount, 259900);
  for (const p of [{ ...payment(), total_amount: -1 }, { ...payment(), settlement_amount: NaN }, { ...payment(), tax: 999999 }, { ...payment(), status: "failed" }, { ...payment(), checkout_session_id: "cs_other" }, { ...payment(), metadata: { ...payment().metadata, owner_id: "attacker" } }]) assert.throws(() => validateDodoPayment(order, p));
  assert.throws(() => validateDodoPayment({ ...order, productId: "original-waffo" }, payment()));
});

test("catalog selection applies to all new credit packs and ignores arbitrary provider values", () => {
  const before = process.env.PAYMENT_PROVIDER;
  try {
    process.env.PAYMENT_PROVIDER = "dodo";
    for (const key of ["starter", "creator", "pro"]) assert.equal(resolveCatalogProduct(key)?.productId, DODO_LIVE_PRODUCTS[key as "starter"].productId);
    assert.equal(selectedPaymentProvider({ PAYMENT_PROVIDER: "client_override" }), "waffo");
    // Explicit Waffo catalog reads must stay Waffo even while new purchases select Dodo.
    assert.notEqual(resolveCatalogProduct("starter", "waffo")?.productId, DODO_LIVE_PRODUCTS.starter.productId);
  } finally { if (before === undefined) delete process.env.PAYMENT_PROVIDER; else process.env.PAYMENT_PROVIDER = before; }
});

test("live checkout validates all four USD products and delegates FX without amount overrides", async () => {
  for (const [key, p] of Object.entries(DODO_LIVE_PRODUCTS)) {
    let body: Record<string, unknown> = {};
    const fake = { products: { retrieve: async () => ({ product_id: p.productId, is_recurring: false, price: { type: "one_time_price", currency: "USD", price: p.amountCents, pay_what_you_want: false } }) }, checkoutSessions: { create: async (input: Record<string, unknown>) => { body = input; return { session_id: "cs_check", checkout_url: "https://checkout.dodopayments.com/session" }; } } };
    const result = await createDodoLiveCheckout({ productId: p.productId, amountCents: p.amountCents, orderId: order.id, owner: order.owner, productKey: key, oneTime: key === "generate-once", returnUrl: "https://faceontrend.com/pricing" }, fake as unknown as Parameters<typeof createDodoLiveCheckout>[1]);
    assert.equal(result.sessionId, "cs_check");
    assert.deepEqual(body.product_cart, [{ product_id: p.productId, quantity: 1 }]);
    assert.equal(body.billing_currency, undefined);
    assert.deepEqual(body.feature_flags, { single_page: true, allow_currency_selection: true, allow_discount_code: false, allow_phone_number_collection: false, require_phone_number: false });
    assert.equal(body.minimal_address, true);
    assert.equal(body.allowed_payment_method_types, undefined);
    assert.equal(body.billing_address, undefined);
    assert.equal(body.customer, undefined);
    assert.equal(body.amount, undefined);
    await assert.rejects(verifyDodoLiveProduct(p.productId, p.amountCents + 1, fake as unknown as Parameters<typeof verifyDodoLiveProduct>[2]), /MISMATCH/);
  }
});

test("live SDK webhook signature checks raw body, timestamp and secret", () => {
  const oldApi = process.env.DODO_LIVE_API_KEY, oldSecret = process.env.DODO_LIVE_WEBHOOK_SECRET;
  const key = Buffer.from("test-live-signing-key-only-32bytes").toString("base64");
  process.env.DODO_LIVE_API_KEY = "test-key"; process.env.DODO_LIVE_WEBHOOK_SECRET = `whsec_${key}`;
  try {
    const raw = JSON.stringify({ type: "payment.succeeded", data: payment() }); const id = "msg_1", timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac("sha256", Buffer.from(key, "base64")).update(`${id}.${timestamp}.${raw}`).digest("base64");
    const headers = new Headers({ "webhook-id": id, "webhook-timestamp": timestamp, "webhook-signature": `v1,${signature}` });
    assert.equal(verifyDodoLiveWebhook(raw, headers).type, "payment.succeeded");
    assert.throws(() => verifyDodoLiveWebhook(raw + " ", headers));
    assert.throws(() => verifyDodoLiveWebhook(raw, new Headers()));
  } finally { if (oldApi === undefined) delete process.env.DODO_LIVE_API_KEY; else process.env.DODO_LIVE_API_KEY = oldApi; if (oldSecret === undefined) delete process.env.DODO_LIVE_WEBHOOK_SECRET; else process.env.DODO_LIVE_WEBHOOK_SECRET = oldSecret; }
});

test("real Postgres functions fulfill/reverse each provider-owned order once, including refund-before-payment", async () => {
  const db = new PGlite(); await db.exec(await readFile(new URL("../neon/migrations/0001_faceontrend.sql", import.meta.url), "utf8"));
  let current = payment();
  const deps = { client: { payments: { retrieve: async () => current }, refunds: { retrieve: async () => ({ status: "succeeded", payment_id: current.payment_id, business_id: current.business_id }) } }, transaction: async (work: (execute: DodoExecutor) => Promise<void>) => { await db.transaction(tx => work((sql, values) => tx.query(sql, values))); } };
  const call = (type: string, data: unknown = current) => fulfillDodoEventUsing({ type, business_id: "bus_1", data }, `msg_${type}`, deps);
  try {
    await db.query("insert into faceontrend.payment_orders(id,user_id,plan_id,product_id,currency,amount_cents,credits,status,gateway_order_id) values($1,$2,'starter',$3,'USD',2990,1000,'pending',$4)", [order.id, order.owner, order.productId, order.gateway]);
    await call("payment.failed");
    assert.equal((await db.query<{ status: string }>("select status from faceontrend.payment_orders")).rows[0].status, "pending");
    await call("payment.succeeded"); await call("payment.succeeded");
    assert.equal((await db.query<{ balance: number }>("select balance from faceontrend.wallets")).rows[0].balance, 1000);
    assert.equal((await db.query("select * from faceontrend.credit_transactions where kind='purchase'")).rows.length, 1);
    // Changing the active channel does not affect historical Dodo fulfillment.
    current = { ...current, refund_status: "full" };
    await call("refund.succeeded", { payment_id: current.payment_id, refund_id: "ref_1" }); await call("refund.succeeded", { payment_id: current.payment_id, refund_id: "ref_1" });
    await call("payment.succeeded");
    assert.equal((await db.query<{ balance: number }>("select balance from faceontrend.wallets")).rows[0].balance, 0);
    assert.equal((await db.query("select * from faceontrend.credit_transactions where kind='reversal'")).rows.length, 1);
    const passId = randomUUID(), pass = DODO_LIVE_PRODUCTS["generate-once"];
    await db.query("insert into faceontrend.one_time_orders(id,anonymous_session_hash,waffo_buyer_identity,product_key,product_id,amount_cents,currency,valid_days,template_id,duration_seconds,resolution,aspect_ratio,photo_storage_ref,upload_after_payment,delivery_mode,gateway_order_id,checkout_expires_at) values($1,$2,'guest-1','generate-once',$3,999,'USD',0,'money-flex-ai',15,'720P','9:16',null,true,'browser',$4,now()+interval '1 day')", [passId, "a".repeat(64), `dodo:${pass.productId}`, order.gateway]);
    current = { ...payment(), payment_id: "pay_pass", refund_status: "full", product_cart: [{ product_id: pass.productId, quantity: 1 }], metadata: { ...payment().metadata, order_id: passId, owner_id: "guest-1", product_key: "generate-once", purchase_mode: "one_time", base_amount_cents: "999" } };
    await call("refund.succeeded", { payment_id: current.payment_id, refund_id: "ref_pass" }); await call("payment.succeeded");
    const result = (await db.query<{ payment_status: string; entitlement_status: string }>("select payment_status,entitlement_status from faceontrend.one_time_orders where id=$1", [passId])).rows[0];
    assert.equal(result.payment_status, "refunded"); assert.equal(result.entitlement_status, "revoked");
  } finally { await db.close(); }
});


test("official SDK serializes single-page checkout and server-provided email without changing order ownership", async () => {
  for (const [key, p] of Object.entries(DODO_LIVE_PRODUCTS)) {
    for (const buyerEmail of [undefined, "buyer@example.test"]) {
      let sent: Record<string, unknown> = {};
      let idempotency = "";
      const client = new DodoPayments({ bearerToken: "mock-key", environment: "live_mode", maxRetries: 0, fetch: async (url, init) => {
        if (String(url).includes("/products/")) return Response.json({ product_id: p.productId, is_recurring: false, price: { type: "one_time_price", currency: "USD", price: p.amountCents } });
        sent = JSON.parse(String(init?.body));
        idempotency = new Headers(init?.headers).get("idempotency-key") || "";
        return Response.json({ session_id: "cs_mock", checkout_url: "https://checkout.dodopayments.com/session/cs_mock" });
      } });
      await createDodoLiveCheckout({ productId: p.productId, amountCents: p.amountCents, orderId: order.id, owner: "original-owner", productKey: key, oneTime: key === "generate-once", returnUrl: "https://faceontrend.com/pricing", buyerEmail }, client);
      assert.deepEqual(sent.customer, buyerEmail ? { email: buyerEmail } : undefined);
      assert.equal((sent.metadata as Record<string,string>).owner_id, "original-owner");
      assert.equal((sent.metadata as Record<string,string>).base_amount_cents, String(p.amountCents));
      assert.equal(sent.billing_currency, undefined);assert.equal(sent.allowed_payment_method_types, undefined);
      assert.equal(sent.minimal_address, true);
      assert.equal((sent.feature_flags as Record<string,boolean>).single_page, true);
      assert.equal((sent.feature_flags as Record<string,boolean>).require_phone_number, false);
      assert.equal(idempotency, `faceontrend:dodo:checkout:${order.id}`);
    }
  }
});

test("single-page API rejection is propagated without a silent checkout fallback", async () => {
  let creates = 0;
  const client = new DodoPayments({ bearerToken: "mock-key", environment: "live_mode", maxRetries: 0, fetch: async url => {
    if (String(url).includes("/products/")) return Response.json({ product_id: product.productId, is_recurring: false, price: { type: "one_time_price", currency: "USD", price: product.amountCents } });
    creates++;return Response.json({ message: "single_page not available", code: "VALIDATION_ERROR" }, { status: 422 });
  } });
  await assert.rejects(createDodoLiveCheckout({ productId: product.productId, amountCents: product.amountCents, orderId: order.id, owner: order.owner, productKey: "starter", oneTime: false, returnUrl: "https://faceontrend.com/pricing" }, client), (err: unknown) => (err as {status?:number}).status === 422);
  assert.equal(creates, 1);
});
