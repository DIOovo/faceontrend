import test from "node:test";
import assert from "node:assert/strict";
import { validCreationDraft, loadCreationDraft, saveCreationDraft, type CreationDraft } from "../lib/client/creationDraft.ts";
const draft: CreationDraft = { templateId: "test", files: [null, new File(["photo"], "subject.png"), null], duration: 10, resolution: "720P", aspect: "1:1", mode: "credits", speedTransport: "photo", savedAt: 1000 };
test("drafts preserve optional role positions and reject expired, wrong-template and oversized data", () => {
  assert.ok(validCreationDraft(draft, "test", 2000));
  assert.equal(draft.files[0], null);
  assert.equal(validCreationDraft(draft, "other", 2000), false);
  assert.equal(validCreationDraft(draft, "test", 1000 + 24*60*60*1000), false);
  assert.equal(validCreationDraft(draft, "test", 900), false);
  assert.equal(validCreationDraft({...draft, files: Array(13).fill(null)}, "test", 2000), false);
});
test("disabled browser storage never blocks navigation", async () => {
  assert.equal(await loadCreationDraft("missing"), null);
  assert.equal(await saveCreationDraft({...draft, savedAt: Date.now()}), false);
});
