import test from "node:test";
import assert from "node:assert/strict";
import { clearNanoBananaDraft, loadNanoBananaDraft, saveNanoBananaDraft, type NanoBananaDraft } from "../lib/client/nanoBananaDraft.ts";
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


test("the Nano Banana login draft restores only the selected prompt, quality and framing in the same session", (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "sessionStorage", previous);
    else Reflect.deleteProperty(globalThis, "sessionStorage");
  });
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      setItem: (key: string, value: string) => storage.set(key, value),
      getItem: (key: string) => storage.get(key) ?? null,
      removeItem: (key: string) => storage.delete(key),
    },
  });

  const draft: NanoBananaDraft = {
    prompt: " Keep the bike. Change the background. ",
    resolution: "4K",
    aspectRatio: "16:9",
    hasReferencePhoto: true,
  };
  const draftWithPhoto = { ...draft, photo: new File(["photo"], "private-reference.png") };
  saveNanoBananaDraft(draftWithPhoto);
  const [[key, raw]] = [...storage.entries()];
  const stored = JSON.parse(raw);
  assert.deepEqual(Object.keys(stored).sort(), ["aspectRatio", "hasReferencePhoto", "prompt", "resolution", "savedAt"]);
  assert.deepEqual(loadNanoBananaDraft(stored.savedAt), draft);
  assert.equal(loadNanoBananaDraft(stored.savedAt + 30 * 60 * 1000), null);
  assert.equal(storage.size, 0);

  storage.set(key, JSON.stringify({ ...stored, resolution: "8K" }));
  assert.equal(loadNanoBananaDraft(stored.savedAt), null);
  assert.equal(storage.size, 0);

  saveNanoBananaDraft(draft);
  clearNanoBananaDraft();
  assert.equal(loadNanoBananaDraft(), null);
});
