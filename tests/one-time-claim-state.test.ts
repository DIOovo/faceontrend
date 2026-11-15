import assert from "node:assert/strict";
import test from "node:test";
import { shouldPollClaim, submissionFailure } from "../lib/one-time/claimState.ts";
import { validPhotoDraft, loadPhotoDraft, savePhotoDraft } from "../lib/one-time/photoDraft.ts";

test("payment confirmation and in-progress generation keep polling; closed orders stop", () => {
  for (const workflowStatus of [undefined, "awaiting_payment", "awaiting_submission", "queued", "processing", "awaiting_delivery"]) assert.equal(shouldPollClaim({paymentStatus:"paid",workflowStatus}),true);
  for (const workflowStatus of ["completed","delivered","generation_failed","action_required","expired"]) assert.equal(shouldPollClaim({paymentStatus:"paid",workflowStatus}),false);
  for (const paymentStatus of ["failed","refunded","cancelled","expired"]) assert.equal(shouldPollClaim({paymentStatus}),false);
  assert.equal(shouldPollClaim({error:"NOT_FOUND"}),false);
});
test("ambiguous and transport failures never promise a refund or unused pass", () => {
  for (const code of [undefined,"INTERNAL_ERROR","GENERATION_STATE_UNCERTAIN"]) assert.doesNotMatch(submissionFailure(code), /has not been consumed|refund has been|pass remains available/);
  assert.match(submissionFailure(),/checking your order/);
  assert.match(submissionFailure("GENERATION_STATE_UNCERTAIN"),/Do not submit again/);
  assert.match(submissionFailure("PAYMENT_NOT_CONFIRMED"),/do not pay again/i);
});
test("drafts preserve empty role slots, match the purchased template, expire, and enforce size", () => {
  const file = new File(["photo"],"photo.png",{type:"image/png"});
  const draft = {templateId:"jisoo",mode:"dancers" as const,files:[null,file],savedAt:1000};
  assert.equal(validPhotoDraft(draft,"jisoo",2000),true);
  assert.equal(validPhotoDraft(draft,"different",2000),false);
  assert.equal(validPhotoDraft(draft,"jisoo",1000+86400000),false);
  assert.equal(validPhotoDraft(draft,"jisoo",999),false);
  assert.equal(validPhotoDraft({...draft,files:[new File([new Uint8Array(4*1024*1024+1)],"large.png")]},"jisoo",2000),false);
});
test("disabled browser storage does not block checkout or recovery", async () => {
  assert.equal(await loadPhotoDraft("order","template"),null);
  await savePhotoDraft("order",{templateId:"template",mode:"files",files:[new File(["x"],"x.png")],savedAt:Date.now()});
});
