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

test("all real generation entry points gate before paid side effects", async () => {
  const service = await readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8");
  const gate = service.indexOf("await requireWaffoProductionGeneration()", service.indexOf("export async function createGeneration"));
  assert.ok(gate > -1);
  for (const sideEffect of ["runNsfwDetection", "putObject(", "holdCredits(", "store.insert(", "provider.createJob("]) {
    assert.ok(gate < service.indexOf(sideEffect, gate), `${sideEffect} must occur after the Waffo gate`);
  }
  const recover = service.slice(service.indexOf("export async function recoverActiveRealJobs"));
  assert.ok(recover.indexOf("requireWaffoProductionGeneration") < recover.indexOf("claimActiveRealJobs"));

  const oneTime = await readFile(new URL("../lib/one-time/generation.ts", import.meta.url), "utf8");
  const browserStart = oneTime.slice(oneTime.indexOf("export async function startOneTimeGeneration"));
  assert.ok(browserStart.indexOf("requireWaffoProductionGeneration") < browserStart.indexOf("claimBrowserOneTimeGeneration"));
  const legacyStart = oneTime.slice(oneTime.indexOf("export async function startLegacyEmailOneTimeGeneration"));
  assert.ok(legacyStart.indexOf("requireWaffoProductionGeneration") < legacyStart.indexOf("claimOneTimeGeneration"));

  const checkout = await readFile(new URL("../app/api/one-time/checkout/route.ts", import.meta.url), "utf8");
  const checkoutPost = checkout.slice(checkout.indexOf("export async function POST"));
  assert.ok(checkoutPost.indexOf("requireWaffoCheckoutCatalogReady") < checkoutPost.indexOf("consumeAnonymousUploadLimit"));
  assert.ok(checkoutPost.indexOf("requireWaffoCheckoutCatalogReady") < checkoutPost.indexOf("createWaffoCheckout("));
  const upload = await readFile(new URL("../lib/one-time/upload.ts", import.meta.url), "utf8");
  const uploadBody = upload.slice(upload.indexOf("export async function uploadAndStartOneTimeGeneration"));
  assert.ok(uploadBody.indexOf("requireWaffoProductionGeneration") < uploadBody.indexOf("runNsfwDetection("));
  assert.ok(uploadBody.indexOf("requireWaffoProductionGeneration") < uploadBody.indexOf("putObject("));
});

test("the client exposes only the neutral temporary-unavailability message", async () => {
  const generator = await readFile(new URL("../components/generator/GeneratorTool.tsx", import.meta.url), "utf8");
  const claim = await readFile(new URL("../components/one-time/OneTimeClaim.tsx", import.meta.url), "utf8");
  const message = "Video generation is temporarily unavailable. Please try again later.";
  assert.match(generator, new RegExp(message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(claim, new RegExp(message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.ok(
    claim.indexOf('message && status.deliveryMode === "browser"')
      < claim.indexOf('if (status.workflowStatus === "awaiting_submission" || busy) return')
  );
  assert.doesNotMatch(`${generator}\n${claim}`, /Waffo.*(review|approval|pending)/i);
});
