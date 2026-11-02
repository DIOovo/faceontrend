import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { canAccessOneTimeResult } from "../lib/one-time/downloadPolicy.ts";

test("anonymous download requires the owning cookie; legacy email tokens remain limited to old email orders",()=>{
  const order={entitlementStatus:"consumed",deliveryMode:"browser"};
  assert.equal(canAccessOneTimeResult(order,true,false),true);
  assert.equal(canAccessOneTimeResult(order,false,false),false);
  assert.equal(canAccessOneTimeResult(order,false,true),false);
  assert.equal(canAccessOneTimeResult({...order,entitlementStatus:"available"},true,false),false);
  assert.equal(canAccessOneTimeResult({...order,deliveryMode:"email"},false,true),true);
});

test("an R2 result gets a short-lived signed URL without downloading the video",async()=>{
  // Isolated test process, fake credentials, offline signing only.
  process.env.R2_ACCOUNT_ID="offline-test";
  process.env.R2_ACCESS_KEY_ID="offline-test";
  process.env.R2_SECRET_ACCESS_KEY="offline-test-secret";
  process.env.R2_PRIVATE_BUCKET="offline-private";
  const { createDownloadRedirect }=await import("../lib/storage.ts");
  const signed=await createDownloadRedirect("r2:offline-private:private/pioneertemplate/outputs/job.mp4",600,"video.mp4");
  assert.ok(signed);
  const url=new URL(signed);
  assert.equal(url.searchParams.get("X-Amz-Expires"),"600");
  assert.equal(url.searchParams.get("response-content-disposition"),'attachment; filename="video.mp4"');
  assert.equal(await createDownloadRedirect("r2:foreign-bucket:private/result.mp4"),null);
  const route=await readFile(new URL("../app/api/one-time/download/[orderId]/route.ts",import.meta.url),"utf8");
  assert.match(route,/startsWith\("r2:"\)/);
  assert.match(route,/NextResponse\.redirect\(signed, 302\)/);
  assert.match(route,/if \(!job\.resultAudioRef\.startsWith\("mock:"\) \|\| process\.env\.NODE_ENV === "production"\)/);
});
