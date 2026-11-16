import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { getTemplate, videoConfigurationReady } from "../lib/config/video.ts";
import { getTemplate as materializedTemplate } from "../lib/config/templates.ts";
import { getTemplateGenerationCredits } from "../lib/config/pricing.ts";
import { canonicalTemplateRoutes } from "../lib/config/templateRoutes.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";
import { requireOneTimeTemplate } from "../lib/one-time/validation.ts";

const parent = generationTemplates.find(t => t.id === "wassup-in-a-minute-ai")!;
test("four exact reference IDs bind preview, model input, framing and the same server quote", () => {
  assert.equal(parent.referenceVersions?.length, 5);
  for (const [index, version] of parent.referenceVersions!.filter(v => v.id !== "wassup-in-a-minute-ai-v5").entries()) {
    const t = getTemplate(version.id)!;
    assert.ok(videoConfigurationReady(version.id));
    assert.equal(t.referenceByDuration[4], `WassupinaMinute/WassupinaMinutereference${index + 1}.mp4`);
    assert.equal(version.showFile, `WassupinaMinute${index + 1}.mp4`);
    assert.deepEqual(t.aspectRatios, ["16:9"]);
    assert.equal(t.minPhotos, 1); assert.equal(t.maxPhotos, 1);
    assert.equal(materializedTemplate(version.id)?.wan3ReferenceByDuration[4], t.referenceByDuration[4]);
    assert.equal(nanoApiPromptForTemplate({ id: version.id, wan3Prompt: t.prompt }, [1]), t.prompt);
    assert.deepEqual((["480P", "720P", "1080P"] as const).map(r => getTemplateGenerationCredits(version.id, 4, r)), [27, 67, 187]);
    assert.equal(getTemplateGenerationCredits(version.id, 5, "720P"), null);
    assert.equal(requireOneTimeTemplate(version.id, 4, "720P", "16:9").id, version.id);
    if (index) assert.equal(canonicalTemplateRoutes.has(version.id), false);
  }
  for (const id of [parent.id + "-v99", parent.id + "-v2-extra", "unknown-v2"]) assert.equal(getTemplate(id), undefined);
});

test("a paid guest order and its single-use job retain the selected reference ID", async () => {
  const db = new PGlite();
  try {
    await db.exec(await readFile(new URL("../neon/migrations/0001_faceontrend.sql", import.meta.url), "utf8"));
    const orderId = randomUUID(), jobId = randomUUID(), session = "a".repeat(64), selected = parent.referenceVersions!.find(v => v.id === "wassup-in-a-minute-ai-v4")!.id;
    await db.query("insert into faceontrend.one_time_orders(id,anonymous_session_hash,waffo_buyer_identity,product_key,product_id,amount_cents,currency,valid_days,template_id,duration_seconds,resolution,aspect_ratio,upload_after_payment,delivery_mode,checkout_expires_at) values($1,$2,'test-buyer','generate-once','test-product',999,'USD',0,$3,4,'720P','16:9',true,'browser',now()+interval '1 day')", [orderId, session, selected]);
    await db.query("select faceontrend.fulfill_one_time_order($1,'test-gateway')", [orderId]);
    await db.query("select * from faceontrend.claim_uploaded_one_time_generation($1,$2,$3,'r2:test/photo.webp')", [orderId, session, jobId]);
    const job = (await db.query<{ template_id: string; credits_charged: number }>("select template_id,credits_charged from faceontrend.generation_jobs where id=$1", [jobId])).rows[0];
    assert.equal(job.template_id, selected); assert.equal(job.credits_charged, 0);
    assert.equal(materializedTemplate(job.template_id)?.wan3ReferenceByDuration[4], "WassupinaMinute/WassupinaMinutereference4.mp4");
    const replay = await db.query<{ created: boolean }>("select * from faceontrend.claim_uploaded_one_time_generation($1,$2,$3,'r2:test/again.webp')", [orderId, session, randomUUID()]);
    assert.equal(replay.rows[0].created, false);
  } finally { await db.close(); }
});
