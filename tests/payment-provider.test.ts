import test from "node:test";
import assert from "node:assert/strict";
import { selectedPaymentProvider, DODO_LIVE_PRODUCTS, paymentProductSnapshot, orderPaymentProvider } from "../lib/payments/paymentProvider.ts";

test("new-order channel selection fails safely to Waffo", () => {
  for (const value of [undefined, "", "waffo", "DODO", " dodo ", "unknown"]) assert.equal(selectedPaymentProvider({ PAYMENT_PROVIDER: value }), "waffo");
  assert.equal(selectedPaymentProvider({ PAYMENT_PROVIDER: "dodo" }), "dodo");
});
test("the four Dodo products retain USD base-price and credit definitions", () => {
  assert.deepEqual(Object.values(DODO_LIVE_PRODUCTS).map(p => [p.amountCents, p.credits, p.currency]), [[999, 0, "USD"], [2990, 1000, "USD"], [4990, 1800, "USD"], [9990, 3800, "USD"]]);
  assert.equal(new Set(Object.values(DODO_LIVE_PRODUCTS).map(p => p.productId)).size, 4);
});
test("immutable snapshots distinguish providers independently of the current switch", () => {
  const old = "original-waffo-product";
  assert.equal(paymentProductSnapshot("waffo", old), old);
  assert.equal(orderPaymentProvider(old), "waffo");
  const current = paymentProductSnapshot("dodo", DODO_LIVE_PRODUCTS.starter.productId);
  assert.equal(orderPaymentProvider(current), "dodo");
  assert.throws(() => paymentProductSnapshot("dodo", current));
  // A later configuration change cannot reinterpret existing snapshots.
  for (const selected of ["waffo", "dodo"]) {
    selectedPaymentProvider({ PAYMENT_PROVIDER: selected });
    assert.equal(orderPaymentProvider(old), "waffo");
    assert.equal(orderPaymentProvider(current), "dodo");
  }
});
