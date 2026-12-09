import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { providerIdFromStored, resolveVideoProviderId } from "../lib/providers/providerSelection.ts";

test("provider selection defaults to Bailian, supports local env, and gives production DB precedence", () => {
  assert.equal(resolveVideoProviderId({ production: false }), "bailian");
  assert.equal(resolveVideoProviderId({ production: false, environment: "seeapi", persisted: "bailian" }), "seeapi");
  assert.equal(resolveVideoProviderId({ production: true, environment: "bailian", persisted: "seeapi" }), "seeapi");
  assert.equal(resolveVideoProviderId({ production: true, environment: "invalid", persisted: "invalid" }), "bailian");
});

test("historical and new jobs resolve their persisted provider independently of the current default", () => {
  assert.equal(providerIdFromStored("wan3.0-video:wan3:720P:10s"), "bailian");
  assert.equal(providerIdFromStored("bailian"), "bailian");
  assert.equal(providerIdFromStored("seeapi"), "seeapi");
  assert.equal(providerIdFromStored(""), null);
});

test("provider settings migration is additive and restricts stored values", async () => {
  const db = new PGlite();
  await db.exec("create schema faceontrend; create table faceontrend.generation_jobs(id uuid primary key, provider text not null);");
  const migration = (await readFile(new URL("../neon/migrations/0003_video_provider_settings.sql", import.meta.url), "utf8"))
    .replaceAll("pioneertemplate.", "faceontrend.");
  await db.exec(migration);
  await db.query("insert into faceontrend.app_settings(key,value,updated_by) values ('video_api_provider','seeapi','admin@example.com')");
  const selected = await db.query<{ value: string }>("select value from faceontrend.app_settings where key='video_api_provider'");
  assert.equal(selected.rows[0]?.value, "seeapi");
  await assert.rejects(() => db.query("update faceontrend.app_settings set value='automatic' where key='video_api_provider'"));
  const jobs = await db.query<{ total: number }>("select count(*)::int as total from faceontrend.generation_jobs");
  assert.equal(jobs.rows[0]?.total, 0);
  await db.close();
});

test("admin API verifies the Neon user server-side and does not return keys", async () => {
  const [route, page, service, oneTime] = await Promise.all([
    readFile(new URL("../app/api/admin/settings/video-provider/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/settings/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/one-time/generation.ts", import.meta.url), "utf8"),
  ]);
  assert.match(route, /getVerifiedAuthUser/);
  assert.match(route, /isAdminUser/);
  assert.match(route, /status: 403/);
  assert.doesNotMatch(route, /API_KEY/);
  assert.match(page, /if \(!isAdminUser\(user\)\) notFound\(\)/);
  assert.match(service, /providerName = provider\?\.name \?\? "replicate"/);
  assert.match(service, /provider: providerName/);
  assert.match(service, /getProviderForJob\(job\.mock, job\.provider\)/);
  assert.match(oneTime, /await store\.update\(job\.id, \{ provider: provider\.name \}\)/);
  assert.match(oneTime, /providerIdempotencyKey: job\.id/);
});
