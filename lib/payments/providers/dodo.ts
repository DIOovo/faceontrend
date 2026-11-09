import { dodoCheckoutOptions } from "./dodoCheckoutOptions.ts";
import { timingSafeEqual } from "node:crypto";
import DodoPayments from "dodopayments";

type Environment = Record<string, string | undefined>;

// Independent sandbox switch. A production deployment must never enable this path.
export function dodoTestEnabled(env: Environment = process.env) {
  return env.DODO_TEST_ENABLED === "true" && env.VERCEL_ENV !== "production" &&
    (env.VERCEL_ENV === "preview" || env.NODE_ENV !== "production");
}

export function dodoTestAccessAllowed(token: string | null, env: Environment = process.env) {
  const expected = env.DODO_TEST_ACCESS_TOKEN?.trim();
  if (!expected || expected.length < 32 || !token) return false;
  const a = Buffer.from(token), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function dodoTestClient(env: Environment = process.env) {
  const bearerToken = env.DODO_TEST_API_KEY?.trim();
  if (!bearerToken) throw new Error("DODO_TEST_NOT_CONFIGURED");
  return new DodoPayments({
    bearerToken,
    environment: "test_mode",
    webhookKey: env.DODO_TEST_WEBHOOK_SECRET?.trim() || null,
    maxRetries: 0,
    timeout: 20_000,
  });
}

export function dodoTestReturnUrl(env: Environment = process.env) {
  const raw = env.DODO_TEST_RETURN_URL?.trim() ||
    (env.VERCEL_URL ? `https://${env.VERCEL_URL}/pricing?dodo_test=returned` : "");
  const url = new URL(raw);
  if (url.username || url.password || (url.protocol !== "https:" &&
    !(env.NODE_ENV !== "production" && url.protocol === "http:" && url.hostname === "localhost"))) {
    throw new Error("DODO_TEST_RETURN_URL_INVALID");
  }
  return url.toString();
}

export async function createDodoTestCheckout(
  metadata: Record<string, string>,
  env: Environment = process.env,
  client = dodoTestClient(env),
) {
  if (!dodoTestEnabled(env)) throw new Error("DODO_TEST_DISABLED");
  const productId = env.DODO_TEST_ONE_TIME_PRODUCT_ID?.trim();
  if (!productId) throw new Error("DODO_TEST_NOT_CONFIGURED");
  const returnUrl = dodoTestReturnUrl(env);
  const product = await client.products.retrieve(productId);
  if (product.product_id !== productId || product.is_recurring || product.price.type !== "one_time_price" ||
    product.price.currency !== "USD" || product.price.price !== 999 || product.price.pay_what_you_want) {
    throw new Error("DODO_TEST_PRODUCT_MISMATCH");
  }
  // Dodo owns FX/charm pricing. No client amount/currency/product overrides.
  const result = await client.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    return_url: returnUrl,
    ...dodoCheckoutOptions(),
    metadata: { ...metadata, site_id: "faceontrend", purchase_mode: "one_time_test", fulfillment: "disabled" },
  });
  const url = new URL(result.checkout_url || "");
  if (url.protocol !== "https:" || url.hostname !== "test.checkout.dodopayments.com") {
    throw new Error("DODO_TEST_CHECKOUT_URL_INVALID");
  }
  return { url: url.toString(), sessionId: result.session_id, testMode: true, fulfillmentEnabled: false };
}

export function verifyDodoTestWebhook(raw: string, headers: Headers, env: Environment = process.env) {
  if (!env.DODO_TEST_WEBHOOK_SECRET?.trim()) throw new Error("DODO_TEST_WEBHOOK_NOT_CONFIGURED");
  // Always supply headers: SDK unwrap without headers skips signature verification.
  return dodoTestClient(env).webhooks.unwrap(raw, {
    headers: {
      "webhook-id": headers.get("webhook-id") || "",
      "webhook-signature": headers.get("webhook-signature") || "",
      "webhook-timestamp": headers.get("webhook-timestamp") || "",
    },
  });
}
