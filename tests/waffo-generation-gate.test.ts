import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { evaluateWaffoCheckoutCatalogReadiness, evaluateWaffoProductionReadiness } from "../lib/payments/waffoProductionReadiness.ts";

const products = [
  { id: "PROD_a", status: "active", hasProdVersion: true },
  { id: "PROD_b", status: "active", hasProdVersion: true },
];

test("Waffo generation readiness requires an approved active store and published active products", () => {
  const ready = evaluateWaffoProductionReadiness([
    { id: "STO_1", status: "active", prodEnabled: true, onetimeProducts: products },
  ], ["PROD_a", "PROD_b"]);
  assert.deepEqual(ready, { ready: true, reason: "ready" });

  assert.equal(evaluateWaffoProductionReadiness([
    { id: "STO_1", status: "active", prodEnabled: false, onetimeProducts: products },
  ], ["PROD_a", "PROD_b"]).ready, false);
  assert.equal(evaluateWaffoProductionReadiness([
    { id: "STO_1", status: "active", prodEnabled: true, onetimeProducts: [{ ...products[0], hasProdVersion: false }, products[1]] },
  ], ["PROD_a", "PROD_b"]).ready, false);
  assert.equal(evaluateWaffoProductionReadiness([
    { id: "STO_1", status: "active", prodEnabled: true, onetimeProducts: [{ ...products[0], status: "inactive" }, products[1]] },
  ], ["PROD_a", "PROD_b"]).ready, false);
  assert.equal(evaluateWaffoProductionReadiness([
    { id: "STO_1", status: "active", prodEnabled: true, onetimeProducts: [products[0]] },
  ], ["PROD_a", "PROD_b"]).ready, false);
});

test("new checkouts require exact remote price parity without changing the generation gate", () => {
  const store = [{
    id: "STO_1",
    status: "active",
    prodEnabled: true,
    onetimeProducts: [
      { ...products[0], prices: [{ currency: "USD", priceInfo: { amount: "29.90" } }] },
      { ...products[1], prices: [{ currency: "USD", priceInfo: { amount: "9.90" } }] },
    ],
  }];
  assert.deepEqual(evaluateWaffoCheckoutCatalogReadiness(store, [
    { id: "PROD_a", currency: "USD", amountCents: 2990 },
    { id: "PROD_b", currency: "USD", amountCents: 990 },
  ], "STO_1"), { ready: true, reason: "ready" });
  assert.deepEqual(evaluateWaffoCheckoutCatalogReadiness(store, [
    { id: "PROD_a", currency: "USD", amountCents: 999 },
  ], "STO_1"), { ready: false, reason: "product_price_mismatch" });
  assert.equal(evaluateWaffoProductionReadiness(store, ["PROD_a"], "STO_1").ready, true);
});

test("generation no longer calls Waffo while image moderation and historical payment verification remain", async () => {
  for (const file of ["../lib/jobs/service.ts", "../lib/one-time/upload.ts", "../lib/one-time/generation.ts"]) {
    const source = await readFile(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(source, /requireWaffoProductionGeneration|runWaffoPromptScan/);
  }
  const service = await readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8");
  const moderation = service.indexOf("await runNsfwDetection(photo)");
  for (const effect of ["putObject(", "holdCredits(", "store.insert(", "provider.createJob("]) assert.ok(moderation > 0 && moderation < service.indexOf(effect), effect);
  const upload = await readFile(new URL("../lib/one-time/upload.ts", import.meta.url), "utf8");
  assert.ok(upload.indexOf("requireGuestModeration(images)") < upload.indexOf("putObject("));
  const checkout = await readFile(new URL("../app/api/one-time/checkout/route.ts", import.meta.url), "utf8");
  assert.match(checkout, /provider === "waffo"/);
  assert.match(checkout, /verifyDodoLiveProduct/);
  const webhook = await readFile(new URL("../app/api/waffo/webhook/route.ts", import.meta.url), "utf8");
  assert.match(webhook, /verifyWaffoWebhook/);
});

test("the client exposes only the neutral temporary-unavailability message", async () => {
  const generator = await readFile(new URL("../components/generator/GeneratorTool.tsx", import.meta.url), "utf8");
  const claim = await readFile(new URL("../components/one-time/OneTimeClaim.tsx", import.meta.url), "utf8") + "\n" + await readFile(new URL("../lib/one-time/claimState.ts", import.meta.url), "utf8");
  const message = "Video generation is temporarily unavailable. Please try again later.";
  assert.match(generator, new RegExp(message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(claim, new RegExp(message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.ok(
    claim.indexOf('message && status.deliveryMode === "browser"')
      < claim.indexOf('if (status.workflowStatus === "awaiting_submission" || busy) return')
  );
  assert.doesNotMatch(`${generator}\n${claim}`, /Waffo.*(review|approval|pending)/i);
});
