import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const source = (path: string) => readFile(new URL(path, root), "utf8");

test("one-time purchases are fail-closed without requiring email delivery", async () => {
  const features = await source("lib/config/features.ts");
  const config = await source("lib/config/oneTime.ts");
  assert.match(features, /ONE_TIME_PURCHASE_ENABLED\s*!==\s*"false"/);
  for (const name of ["WAFFO_PRODUCT_ONE_TIME", "ONE_TIME_PRICE_CENTS", "ONE_TIME_PASS_VALID_DAYS", "ONE_TIME_SESSION_SECRET"]) {
    assert.match(config, new RegExp(name));
  }
  assert.match(config, /ONE_TIME_PASS_VALID_DAYS\?\.trim\(\) === "0"/);
  assert.match(config, /generationPublicEnabled/);
  assert.match(config, /realGenerationEnabled/);
  assert.match(config, /videoConfigurationReady/);
  const ready = config.slice(config.indexOf("export function oneTimeCheckoutReady"));
  assert.doesNotMatch(ready, /emailDeliveryConfigured/);
});

test("database migration separates anonymous entitlements from account credits atomically", async () => {
  const sql = await source("neon/migrations/0001_faceontrend.sql");
  assert.match(sql, /create table if not exists faceontrend\.one_time_orders/i);
  assert.match(sql, /purchase_mode='credits' and user_id is not null/i);
  assert.match(sql, /purchase_mode='one_time' and user_id is null/i);
  assert.match(sql, /generation_jobs_one_active_one_time_idx/i);
  assert.match(sql, /for update skip locked/i);
  assert.match(sql, /claim_one_time_generation/i);
  assert.match(sql, /complete_one_time_generation/i);
  assert.match(sql, /release_one_time_generation/i);
  assert.match(sql, /require_one_time_action/i);
  assert.match(sql, /when p_exhausted then 'action_required'/i);
});

test("browser-delivery migration is minimal, permanent-compatible and preserves legacy email RPCs", async () => {
  const sql = await source("neon/migrations/0001_faceontrend.sql");
  assert.match(sql, /valid_days between 0 and 365/i);
  assert.match(sql, /delivery_mode in \('email','browser'\)/i);
  assert.match(sql, /when v_order\.valid_days=0 then null/i);
  assert.match(sql, /claim_browser_one_time_generation/i);
  assert.match(sql, /delivery_mode='browser'[\s\S]*'awaiting_submission'/i);
  assert.match(sql, /delivery_mode='browser'[\s\S]*'completed'/i);
  assert.match(sql, /create or replace function faceontrend\.claim_one_time_generation/i);
  assert.doesNotMatch(sql, /drop function.*claim_one_time_deliveries/i);
  assert.doesNotMatch(sql, /drop function.*finish_one_time_delivery/i);
});

test("anonymous checkout accepts only a template spec; moderation happens after payment", async () => {
  const route = await source("app/api/one-time/checkout/route.ts");
  assert.doesNotMatch(route, /req\.formData|runNsfwDetection|putObject|NO_CONSENT|NO_FILE/);
  assert.ok(route.indexOf("await requirePurchasableTemplate") < route.indexOf("await createWaffoCheckout"));
  assert.match(route, /consumeAnonymousUploadLimit/);
  assert.match(route, /setOneTimeSessionCookie/);
  const upload = await source("lib/one-time/upload.ts");
  assert.ok(upload.indexOf('paymentStatus !== "paid"') < upload.indexOf("file.arrayBuffer"));
  assert.ok(upload.indexOf("requireGuestModeration(images)") > 0);
  assert.ok(upload.indexOf("requireGuestModeration(images)") < upload.indexOf("putObject(BUCKETS.uploads"));
  const moderation = upload.indexOf("requireGuestModeration(images)");
  const claim = upload.indexOf("return startUploadedOneTimeGeneration");
  assert.ok(moderation >= 0 && claim > moderation);
  assert.match(upload, /for \(const photo of photos\) images\.push\(await runNsfwDetection\(photo\)\)/);
  assert.doesNotMatch(upload, /Promise\.all\(photos\.map\(\(photo\) => runNsfwDetection\(photo\)\)\)/);
});

test("one-time create rejection restores the pass while uncertain creation requires action", async () => {
  const generation = await source("lib/one-time/generation.ts");
  const createCatch = generation.slice(generation.indexOf("} catch (error) {"), generation.indexOf("try {", generation.indexOf("} catch (error) {") + 1));
  assert.match(createCatch, /PROVIDER_CREATE_OUTCOME_UNKNOWN/);
  assert.match(createCatch, /requireOneTimeAction\(job\.id\)/);
  assert.match(createCatch, /releaseOneTimeGeneration\(job\.id\)/);
  assert.ok(createCatch.indexOf("requireOneTimeAction") < createCatch.indexOf("releaseOneTimeGeneration"));
});

test("the shared Waffo webhook verifies first and branches without crediting anonymous orders", async () => {
  const route = await source("app/api/waffo/webhook/route.ts");
  assert.ok(route.indexOf("verifyWaffoWebhook") < route.indexOf('purchase_mode === "one_time"'));
  assert.match(route, /fulfillOneTimeOrder/);
  const branch = route.slice(route.indexOf('purchase_mode === "one_time"'), route.indexOf('let order'));
  assert.doesNotMatch(branch, /purchaseCredits/);
});

test("one-time status, history and downloads use verified ownership or a bounded legacy token", async () => {
  const status = await source("app/api/one-time/orders/[orderId]/route.ts");
  const history = await source("app/api/one-time/orders/route.ts");
  const download = await source("app/api/one-time/download/[orderId]/route.ts");
  const session = await source("lib/one-time/session.ts");
  const access = await source("lib/one-time/access.ts");
  assert.match(status, /accessibleOneTimeOrder/);
  assert.match(history, /oneTimeIdentity/);
  assert.match(history, /listAccessibleOneTimeOrders/);
  assert.match(download, /accessibleOneTimeOrder/);
  assert.match(access, /readOneTimeSession/);
  assert.match(access, /getVerifiedAuthUser/);
  assert.match(access, /ownsOneTimeOrder/);
  assert.match(download, /verifyDownloadToken/);
  assert.match(download, /canAccessOneTimeResult/);
  assert.match(session, /DOWNLOAD_TOKEN_TTL_SECONDS/);
  assert.match(session, /expiresAt <= Math\.floor\(Date\.now\(\) \/ 1000\)/);
  assert.doesNotMatch(download, /resolveRequestIdentity|getVerifiedAuthUser/);
});

test("new orders use browser delivery while legacy email delivery remains bounded and compatible", async () => {
  const store = await source("lib/one-time/store.ts");
  const generation = await source("lib/one-time/generation.ts");
  const recovery = await source("app/api/internal/jobs/recover/route.ts");
  const email = await source("lib/email/cloudflare.ts");
  const delivery = await source("lib/one-time/delivery.ts");
  assert.match(store, /delivery_mode: "browser"/);
  assert.match(generation, /claimBrowserOneTimeGeneration/);
  assert.match(generation, /startLegacyEmailOneTimeGeneration/);
  assert.match(recovery, /recoverOneTimeDeliveries/);
  assert.match(email, /\/email\/sending\/send/);
  assert.match(email, /Authorization: `Bearer \$\{token\}`/);
  assert.doesNotMatch(email, /attachment/i);
  assert.match(delivery, /RETRY_MS/);
  assert.match(delivery, /attempts >= RETRY_MS\.length/);
  assert.match(delivery, /createDownloadToken/);
});

test("browser claim UI uploads after payment and auto-starts only legacy orders", async () => {
  const claim = await source("components/one-time/OneTimeClaim.tsx");
  const guestHistory = await source("components/one-time/GuestOrderHistory.tsx");
  assert.match(claim, /workflowStatus === "awaiting_submission"/);
  assert.match(claim, /void startGeneration\(\)/);
  assert.match(claim, /!status\.uploadAfterPayment/);
  assert.match(claim, /status\.uploadAfterPayment && status\.entitlementStatus === "available"/);
  assert.match(claim, /form\.set\("consent", "true"\)/);
  assert.match(claim, /templateId/);
  assert.match(claim, /photoSlots/);
  assert.match(claim, /Dancer 1 \(Jisoo\) — optional/);
  assert.match(claim, /Dancer 2 \(Rosé\) — optional/);
  assert.match(claim, /status\.result\.videoUrl/);
  assert.match(claim, /status\.result\.downloadUrl/);
  assert.match(claim, /Save the downloaded video/);
  assert.match(guestHistory, /\/api\/one-time\/orders/);
});

test("the original credit generation route remains authenticated", async () => {
  const route = await source("app/api/generate/route.ts");
  assert.match(route, /getVerifiedAuthUser/);
  assert.match(route, /AUTH_REQUIRED/);
  assert.match(route, /createGeneration/);
  assert.doesNotMatch(route, /one.?time/i);
});
