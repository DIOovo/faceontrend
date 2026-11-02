import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import {
  CHECKOUT_CURRENCY,
  displayAmountToCents,
  resolveCatalogProduct,
  resolveCatalogProductById,
  resolveHistoricalProduct,
} from "../lib/payments/catalog.ts";
import {
  resolveWaffoPrivateKey,
  waffoCheckoutIdempotencyKey,
  waffoConfigured,
  waffoEnvironment,
} from "../lib/payments/providers/waffo.ts";

// ---- 商品目录:productKey 是唯一的客户端输入,金额/积分/Product ID 全部服务端决定 ----
process.env.WAFFO_PRODUCT_STARTER = "product_starter_test";
process.env.WAFFO_PRODUCT_CREATOR = "product_creator_test";
process.env.WAFFO_PRODUCT_PRO = "product_pro_test";
process.env.CREDIT_PACK_STARTER_PRICE_CENTS = "2990";
process.env.CREDIT_PACK_STARTER_CREDITS = "1000";
process.env.CREDIT_PACK_CREATOR_PRICE_CENTS = "4990";
process.env.CREDIT_PACK_CREATOR_CREDITS = "1800";
process.env.CREDIT_PACK_PRO_PRICE_CENTS = "9990";
process.env.CREDIT_PACK_PRO_CREDITS = "3800";

test("catalog maps each productKey to the confirmed production product, price and credits", () => {
  const expected = [
    { key: "starter", productId: "product_starter_test", cents: 2990, credits: 1000 },
    { key: "creator", productId: "product_creator_test", cents: 4990, credits: 1800 },
    { key: "pro", productId: "product_pro_test", cents: 9990, credits: 3800 },
  ] as const;

  for (const item of expected) {
    const product = resolveCatalogProduct(item.key);
    assert.ok(product, `missing product ${item.key}`);
    assert.equal(product.productId, item.productId);
    assert.equal(product.amountCents, item.cents);
    assert.equal(product.credits, item.credits);
    assert.equal(product.currency, CHECKOUT_CURRENCY);
  }
});

test("the local target catalog and One-Time price are prepared for the new launch", async () => {
  const env = await readFile(new URL("../.env.example", import.meta.url), "utf8");
  assert.match(env, /^CREDIT_PACK_STARTER_PRICE_CENTS=2990$/m);
  assert.match(env, /^CREDIT_PACK_STARTER_CREDITS=1000$/m);
  assert.match(env, /^CREDIT_PACK_CREATOR_PRICE_CENTS=4990$/m);
  assert.match(env, /^CREDIT_PACK_CREATOR_CREDITS=1800$/m);
  assert.match(env, /^CREDIT_PACK_PRO_PRICE_CENTS=9990$/m);
  assert.match(env, /^CREDIT_PACK_PRO_CREDITS=3800$/m);
  assert.match(env, /^ONE_TIME_PRICE_CENTS=999$/m);
  assert.match(env, /^ONE_TIME_PASS_VALID_DAYS=0$/m);
});

test("webhooks use immutable order snapshots and retry recoverable mismatches", async () => {
  const webhook = await readFile(new URL("../app/api/waffo/webhook/route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(webhook, /resolveCatalogProduct|resolveHistoricalProduct/);
  assert.match(webhook, /metaProductKey !== order\.plan_id/);
  const mismatch = webhook.slice(webhook.indexOf('eventType}:amount_mismatch'), webhook.indexOf("// ---- 原子入账"));
  assert.match(mismatch, /status: 500/);
  assert.match(webhook, /purchaseCredits\(\s*order\.user_id,\s*order\.credits,\s*order\.id/);
});

test("catalog rejects unknown or injected product keys", () => {
  for (const key of ["", "price", "payment_test", "product_starter_test", "__proto__", "starter "]) {
    assert.equal(resolveCatalogProduct(key), null, `unexpected resolve for ${JSON.stringify(key)}`);
  }
});

test("checkout idempotency key matches the Waffo gateway character set", () => {
  const orderId = "d546c743-ef2d-4e8a-a9a3-1e579a0dd72a";
  const key = waffoCheckoutIdempotencyKey(orderId);
  assert.equal(key, `waffo-checkout-${orderId}`);
  assert.match(key, /^[A-Za-z0-9_-]{1,256}$/);
  assert.doesNotMatch(key, /:/);
});

// ---- 已下架的 ¥1 CNY 测试商品:不可再购买,但 webhook 仍可校验历史订单 ----

test("starter contains no historical payment products", () => {
  assert.equal(resolveCatalogProduct("payment_test"), null);
  assert.equal(resolveHistoricalProduct("payment_test"), null);
});

test("historical product lookup is a closed map without prototype leakage", () => {
  assert.equal(resolveHistoricalProduct("__proto__"), null);
  assert.equal(resolveHistoricalProduct("constructor"), null);
  assert.equal(resolveHistoricalProduct(""), null);
  assert.equal(resolveHistoricalProduct("starter"), null, "formal plans resolve via catalog only");
});

test("formal plans stay USD and are unaffected by retired products", () => {
  for (const key of ["starter", "creator", "pro"]) {
    const product = resolveCatalogProduct(key);
    assert.ok(product, `missing product ${key}`);
    assert.equal(product.currency, CHECKOUT_CURRENCY, `${key} must stay USD`);
  }
});

test("catalog reverse lookup round-trips product ids and rejects unknown ids", () => {
  const starter = resolveCatalogProduct("starter");
  assert.ok(starter);
  assert.equal(resolveCatalogProductById(starter.productId)?.planId, "starter");
  assert.equal(resolveCatalogProductById("product_unknown"), null);
  assert.equal(resolveCatalogProductById(""), null);
});

test("product id env override is honored", () => {
  const previous = process.env.WAFFO_PRODUCT_STARTER;
  process.env.WAFFO_PRODUCT_STARTER = "product_override";
  try {
    assert.equal(resolveCatalogProduct("starter")?.productId, "product_override");
    assert.equal(resolveCatalogProductById("product_override")?.planId, "starter");
  } finally {
    if (previous === undefined) delete process.env.WAFFO_PRODUCT_STARTER;
    else process.env.WAFFO_PRODUCT_STARTER = previous;
  }
});

// ---- 金额:展示字符串 → 最小货币单位(分) ----

test("display amounts convert to minor units without floating point drift", () => {
  assert.equal(displayAmountToCents("9.99"), 999);
  assert.equal(displayAmountToCents("29.90"), 2990);
  assert.equal(displayAmountToCents("49.90"), 4990);
  assert.equal(displayAmountToCents("99.90"), 9990);
  assert.equal(displayAmountToCents("$9.99"), 999);
  assert.equal(displayAmountToCents("1"), 100);
});

test("invalid display amounts return null instead of guessing", () => {
  for (const value of [undefined, null, "", "abc", "$", "9.90abc", "1.999"]) {
    assert.equal(displayAmountToCents(value), null, `unexpected value for ${JSON.stringify(value)}`);
  }
});

// ---- 私钥解析:只做规范化,不泄露内容 ----

test("private key resolves from a full PEM unchanged", () => {
  const previous = process.env.WAFFO_PRIVATE_KEY;
  process.env.WAFFO_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----";
  try {
    assert.equal(
      resolveWaffoPrivateKey(),
      "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----"
    );
  } finally {
    if (previous === undefined) delete process.env.WAFFO_PRIVATE_KEY;
    else process.env.WAFFO_PRIVATE_KEY = previous;
  }
});

test("private key resolves from base64 of a full PEM", () => {
  const pem = "-----BEGIN PRIVATE KEY-----\nQUJD\n-----END PRIVATE KEY-----";
  const previous = process.env.WAFFO_PRIVATE_KEY;
  process.env.WAFFO_PRIVATE_KEY = Buffer.from(pem, "utf8").toString("base64");
  try {
    assert.equal(resolveWaffoPrivateKey(), pem);
  } finally {
    if (previous === undefined) delete process.env.WAFFO_PRIVATE_KEY;
    else process.env.WAFFO_PRIVATE_KEY = previous;
  }
});

test("raw base64 key body is wrapped into a PKCS#8 PEM", () => {
  const previous = process.env.WAFFO_PRIVATE_KEY;
  process.env.WAFFO_PRIVATE_KEY = "QUJD";
  try {
    assert.equal(
      resolveWaffoPrivateKey(),
      "-----BEGIN PRIVATE KEY-----\nQUJD\n-----END PRIVATE KEY-----"
    );
  } finally {
    if (previous === undefined) delete process.env.WAFFO_PRIVATE_KEY;
    else process.env.WAFFO_PRIVATE_KEY = previous;
  }
});

test("key resolution returns null when nothing is configured", () => {
  const previous = process.env.WAFFO_PRIVATE_KEY;
  delete process.env.WAFFO_PRIVATE_KEY;
  try {
    assert.equal(resolveWaffoPrivateKey(), null);
  } finally {
    if (previous !== undefined) process.env.WAFFO_PRIVATE_KEY = previous;
  }
});

test("environment defaults to prod and sandbox maps to test", () => {
  const previous = process.env.WAFFO_ENV;
  delete process.env.WAFFO_ENV;
  assert.equal(waffoEnvironment(), "prod");
  process.env.WAFFO_ENV = "sandbox";
  assert.equal(waffoEnvironment(), "test");
  process.env.WAFFO_ENV = "production";
  assert.equal(waffoEnvironment(), "prod");
  if (previous === undefined) delete process.env.WAFFO_ENV;
  else process.env.WAFFO_ENV = previous;
});

test("waffoConfigured requires both merchant id and private key", () => {
  const previousMerchant = process.env.WAFFO_MERCHANT_ID;
  const previousKey = process.env.WAFFO_PRIVATE_KEY;
  delete process.env.WAFFO_PRIVATE_KEY;
  try {
    delete process.env.WAFFO_MERCHANT_ID;
    assert.equal(waffoConfigured(), false);

    process.env.WAFFO_MERCHANT_ID = "MER_test";
    assert.equal(waffoConfigured(), false, "missing key must stay unconfigured");

    process.env.WAFFO_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nQUJD\n-----END PRIVATE KEY-----";
    assert.equal(waffoConfigured(), true);
  } finally {
    if (previousMerchant === undefined) delete process.env.WAFFO_MERCHANT_ID;
    else process.env.WAFFO_MERCHANT_ID = previousMerchant;
    if (previousKey !== undefined) process.env.WAFFO_PRIVATE_KEY = previousKey;
  }
});
