import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import DodoPayments from "dodopayments";
import { createDodoTestCheckout, dodoTestAccessAllowed, dodoTestEnabled, verifyDodoTestWebhook } from "../lib/payments/providers/dodo.ts";

const key = Buffer.from("test-only-webhook-secret-32-bytes!").toString("base64");
const env = {
  NODE_ENV: "production", VERCEL_ENV: "preview", DODO_TEST_ENABLED: "true",
  DODO_TEST_API_KEY: "test-only-dummy-key", DODO_TEST_ONE_TIME_PRODUCT_ID: "pdt_test",
  DODO_TEST_ACCESS_TOKEN: "test-only-access-token-32-characters",
  DODO_TEST_WEBHOOK_SECRET: `whsec_${key}`, VERCEL_URL: "example-preview.vercel.app",
};

test("Dodo is disabled by default and always disabled on Production", () => {
  assert.equal(dodoTestEnabled({}), false);
  assert.equal(dodoTestEnabled(env), true);
  assert.equal(dodoTestEnabled({ ...env, VERCEL_ENV: "production" }), false);
  assert.equal(dodoTestEnabled({ ...env, VERCEL_ENV: undefined }), false);
  assert.equal(dodoTestEnabled({ ...env, DODO_TEST_ENABLED: "TRUE" }), false);
  assert.equal(dodoTestAccessAllowed(null, env), false);
  assert.equal(dodoTestAccessAllowed("incorrect", env), false);
  assert.equal(dodoTestAccessAllowed(env.DODO_TEST_ACCESS_TOKEN, env), true);
});

test("official SDK creates a fixed-price one-time test checkout without DB or live requests", async () => {
  const requests: { url: string; body: unknown }[] = [];
  const client = new DodoPayments({ bearerToken: "dummy", environment: "test_mode", maxRetries: 0,
    fetch: async (input, init) => {
      const url = String(input);
      requests.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
      return Response.json(url.includes("/products/")
        ? { product_id: "pdt_test", is_recurring: false, price: { type: "one_time_price", currency: "USD", price: 999 } }
        : { session_id: "cks_test", checkout_url: "https://test.checkout.dodopayments.com/session/cks_test" });
    },
  });
  const result = await createDodoTestCheckout({ template_id: "example" }, env, client);
  assert.equal(result.fulfillmentEnabled, false);
  assert.equal(requests.length, 2);
  assert.ok(requests.every((r) => new URL(r.url).hostname === "test.dodopayments.com"));
  const body = requests[1].body as Record<string, unknown>;
  assert.deepEqual(body.product_cart, [{ product_id: "pdt_test", quantity: 1 }]);
  assert.equal(body.return_url, "https://example-preview.vercel.app/pricing?dodo_test=returned");
  assert.equal(body.minimal_address, true);
  assert.deepEqual(body.feature_flags, { single_page: true, allow_currency_selection: true, allow_discount_code: false, allow_phone_number_collection: false, require_phone_number: false });
  assert.equal(body.allowed_payment_method_types, undefined);
  assert.equal(body.customer, undefined);
  assert.equal(body.currency, undefined);
  assert.equal(body.amount, undefined);
});

test("wrong product, recurring product, or price mismatch cannot create checkout", async () => {
  for (const product of [
    { product_id: "other", is_recurring: false, price: { type: "one_time_price", currency: "USD", price: 999 } },
    { product_id: "pdt_test", is_recurring: true, price: { type: "recurring_price", currency: "USD", price: 999 } },
    { product_id: "pdt_test", is_recurring: false, price: { type: "one_time_price", currency: "USD", price: 100 } },
  ]) {
    let calls = 0;
    const client = new DodoPayments({ bearerToken: "dummy", environment: "test_mode", fetch: async () => {
      calls++; return Response.json(product);
    } });
    await assert.rejects(createDodoTestCheckout({}, env, client), /PRODUCT_MISMATCH/);
    assert.equal(calls, 1);
  }
});

function signed(raw: string, timestamp = Math.floor(Date.now() / 1000)) {
  const id = "msg_test_delivery";
  const signature = createHmac("sha256", Buffer.from(key, "base64")).update(`${id}.${timestamp}.${raw}`).digest("base64");
  return new Headers({ "webhook-id": id, "webhook-timestamp": String(timestamp), "webhook-signature": `v1,${signature}` });
}

test("official SDK requires the raw body, valid signature, timestamp, and explicit secret", () => {
  const raw = JSON.stringify({ type: "payment.succeeded", data: { payment_id: "pay_test" } });
  assert.equal(verifyDodoTestWebhook(raw, signed(raw), env).type, "payment.succeeded");
  assert.throws(() => verifyDodoTestWebhook(raw + " ", signed(raw), env));
  assert.throws(() => verifyDodoTestWebhook(raw, new Headers(), env));
  assert.throws(() => verifyDodoTestWebhook(raw, signed(raw, 1), env));
  assert.throws(() => verifyDodoTestWebhook(raw, signed(raw), { ...env, DODO_TEST_WEBHOOK_SECRET: "" }));
  // Re-delivery is safe: signature verification has no state or fulfillment effects.
  assert.equal(verifyDodoTestWebhook(raw, signed(raw), env).type, "payment.succeeded");
});

test("routes keep receipt-only boundary and reuse one-time validation/session", () => {
  const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const webhook = read("app/api/dodo/test-webhook/route.ts");
  assert.doesNotMatch(webhook, /from ["'][^"']*(database|store|credits)|fulfillOneTimeOrder|purchaseCredits/);
  assert.match(webhook, /await req.text\(\)/);
  const checkout = read("app/api/dodo/checkout/route.ts");
  assert.match(checkout, /requireOneTimeTemplate/);
  assert.match(checkout, /getOrCreateOneTimeSession/);
  assert.match(checkout, /Object.keys\(body\).some/);
});
