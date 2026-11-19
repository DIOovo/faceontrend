import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { requireGuestModeration, requireOneTimeTemplate, validateGuestFiles } from "../lib/one-time/validation.ts";

test("active templates with configured technical specs are purchasable", () => {
  assert.equal(requireOneTimeTemplate("window-peeper-ai",14,"720P","9:16").id,"window-peeper-ai");
  assert.equal(requireOneTimeTemplate("ai-arrest-ai",8,"720P","9:16").id,"ai-arrest-ai");
  assert.equal(requireOneTimeTemplate("dime-dime-baby-ai",9,"720P","9:16").id,"dime-dime-baby-ai");
  assert.throws(() => requireOneTimeTemplate("gemini-rain-couple-ai",5,"720P","9:16"), /TEMPLATE_NOT_READY/);
  assert.equal(requireOneTimeTemplate("coffee-making-ai",15,"720P","9:16").id,"coffee-making-ai");
  // Registry prompts longer than the removed 5000-char NanoAPI cap still pass:
  // One-Time readiness no longer forwards prompt text to the provider.
  assert.equal(requireOneTimeTemplate("damon-salvatore-ai",10,"720P","9:16").id,"damon-salvatore-ai");
  assert.equal(requireOneTimeTemplate("jme-ai-video",14,"720P","9:16").id,"jme-ai-video");
  assert.equal(requireOneTimeTemplate("coffee-making-ai",15,"480P","9:16").id,"coffee-making-ai");
  assert.equal(requireOneTimeTemplate("coffee-making-ai",15,"1080P","9:16").id,"coffee-making-ai");
  for (const [duration,resolution,aspect] of [[15,"720P","9:16"],[14,"4K","9:16"],[14,"720P","2:1"]] as const) {
    assert.throws(() => requireOneTimeTemplate("window-peeper-ai",duration,resolution,aspect),/TEMPLATE_NOT_READY/);
  }
});

test("One-Time supports configured specs for public templates with generation enabled", () => {
  for (const template of generationTemplates.filter(item => item.display.publicPage !== false)) {
    for (const duration of template.durationSeconds) {
      for (const resolution of template.resolutions) {
        for (const aspect of template.aspectRatios) {
          const requireTemplate = () => requireOneTimeTemplate(template.id, duration, resolution, aspect);
          if (template.generationPaused) assert.throws(requireTemplate, /GENERATION_TEMPORARILY_UNAVAILABLE/);
          else assert.equal(requireTemplate().id, template.id);
        }
      }
    }
  }
});

test("paid uploads enforce consent, photo count, and an aggregate limit below the platform ceiling", () => {
  assert.throws(() => validateGuestFiles([{size:1}],1,1,false),/NO_CONSENT/);
  assert.throws(() => validateGuestFiles([],1,1,true),/NO_FILE/);
  assert.throws(() => validateGuestFiles([{size:1}],2,2,true),/NOT_ENOUGH_PHOTOS/);
  assert.throws(() => validateGuestFiles([{size:1},{size:1}],1,1,true),/TOO_MANY_PHOTOS/);
  assert.throws(() => validateGuestFiles([{size:3*1024*1024},{size:2*1024*1024}],1,5,true),/FILE_TOO_LARGE/);
  assert.doesNotThrow(() => validateGuestFiles(Array.from({length:5},()=>({size:800000})),1,5,true));
});

test("all existing image and prompt verdicts fail closed except normal plus allow", () => {
  assert.doesNotThrow(()=>requireGuestModeration([{verdict:"normal"}]));
  for (const verdict of ["nsfw","unavailable","unknown"]) assert.throws(()=>requireGuestModeration([{verdict}]));
  assert.throws(()=>requireGuestModeration([]), /MODERATION_UNAVAILABLE/);
});

test("incremental guest migration preserves old orders and enforces paid, owned, single-use claims", async (t) => {
  const db = new PGlite();
  await db.exec(await readFile(new URL("../neon/migrations/0001_faceontrend.sql",import.meta.url),"utf8"));
  const session="a".repeat(64), other="b".repeat(64);
  const legacy=randomUUID();
  await db.query(`insert into faceontrend.one_time_orders(id,anonymous_session_hash,waffo_buyer_identity,product_key,product_id,amount_cents,currency,valid_days,template_id,duration_seconds,resolution,aspect_ratio,photo_storage_ref,delivery_mode,checkout_expires_at)
    values($1,$2,'guest','generate-once','product',900,'USD',0,'window-peeper-ai',10,'720P','9:16','r2:private:legacy.webp','browser',now()+interval '1 day')`,[legacy,session]);
  const migration=(await readFile(new URL("../neon/migrations/0002_guest_checkout_upload.sql",import.meta.url),"utf8"))
    .replaceAll("pioneertemplate.","faceontrend.");
  await db.exec(migration);
  // Increment can be safely rerun; no baseline initialization is involved.
  await db.exec(migration);
  const order=randomUUID();
  await db.query(`insert into faceontrend.one_time_orders(id,anonymous_session_hash,waffo_buyer_identity,product_key,product_id,amount_cents,currency,valid_days,template_id,duration_seconds,resolution,aspect_ratio,delivery_mode,upload_after_payment,checkout_expires_at)
    values($1,$2,'guest-new','generate-once','product',900,'USD',0,'window-peeper-ai',10,'720P','9:16','browser',true,now()+interval '1 day')`,[order,session]);
  const state=async(id=order)=>(await db.query<{payment_status:string;entitlement_status:string;workflow_status:string;photo_storage_ref:string|null;upload_after_payment:boolean}>("select * from faceontrend.one_time_orders where id=$1",[id])).rows[0];
  const claim=(owner:string,ref="r2:private:validated.webp")=>db.query<{job_id:string;created:boolean}>("select * from faceontrend.claim_uploaded_one_time_generation($1,$2,$3,$4)",[order,owner,randomUUID(),ref]);
  await t.test("unpaid visitor cannot generate",async()=>{
    assert.equal((await state()).photo_storage_ref,null);
    await assert.rejects(claim(session),/PAYMENT_NOT_CONFIRMED/);
    assert.equal((await state()).entitlement_status,"pending_payment");
  });
  await t.test("webhook fulfillment is idempotent and leads to upload",async()=>{
    await db.query("select faceontrend.fulfill_one_time_order($1,$2)",[order,"waffo-new"]);
    await db.query("select faceontrend.fulfill_one_time_order($1,$2)",[order,"waffo-new"]);
    assert.equal((await state()).workflow_status,"awaiting_upload");
    assert.equal((await state()).entitlement_status,"available");
  });
  await t.test("order ID without matching browser session cannot claim",async()=>{
    await assert.rejects(claim(other),/ORDER_NOT_FOUND/);
    assert.equal((await state()).entitlement_status,"available");
  });
  await t.test("missing and rejected uploads leave the pass available for corrected inputs",async()=>{
    await assert.rejects(db.query("select * from faceontrend.claim_browser_one_time_generation($1,$2,$3)",[order,session,randomUUID()]),/UPLOAD_REQUIRED/);
    assert.throws(()=>requireGuestModeration([{verdict:"nsfw"}]),/IMAGE_NOT_ALLOWED/);
    assert.equal((await state()).entitlement_status,"available");
    assert.equal((await state()).photo_storage_ref,null);
  });
  await t.test("duplicate submissions reserve one job, zero credits, and cannot overwrite winning photos",async()=>{
    const results=await Promise.all([claim(session,"r2:private:first.webp"),claim(session,"r2:private:second.webp")]);
    assert.equal(results.filter((result)=>result.rows[0].created).length,1);
    assert.equal(results[0].rows[0].job_id,results[1].rows[0].job_id);
    assert.equal((await state()).photo_storage_ref,"r2:private:first.webp");
    const job=results[0].rows[0].job_id;
    const jobs=await db.query<{credits_charged:number;user_id:string|null}>("select credits_charged,user_id from faceontrend.generation_jobs where id=$1",[job]);
    assert.equal(jobs.rows[0].credits_charged,0); assert.equal(jobs.rows[0].user_id,null);
    await db.query("update faceontrend.generation_jobs set status='succeeded' where id=$1",[job]);
    await db.query("select faceontrend.complete_one_time_generation($1)",[job]);
    assert.equal((await state()).entitlement_status,"consumed");
    assert.equal((await claim(session)).rows[0].created,false);
  });
  await t.test("old browser orders retain their pre-uploaded input path",async()=>{
    assert.equal((await state(legacy)).upload_after_payment,false);
    await db.query("select faceontrend.fulfill_one_time_order($1,$2)",[legacy,"waffo-old"]);
    assert.equal((await state(legacy)).workflow_status,"awaiting_submission");
    assert.equal((await state(legacy)).photo_storage_ref,"r2:private:legacy.webp");
    assert.equal((await db.query<{created:boolean}>("select * from faceontrend.claim_browser_one_time_generation($1,$2,$3)",[legacy,session,randomUUID()])).rows[0].created,true);
  });
  await db.close();
});
