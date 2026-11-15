// Photos stay in this browser; this draft is never sent to checkout or analytics.
const DB = "faceontrend-checkout-drafts";
const STORE = "photos";
const TTL = 24 * 60 * 60 * 1000;
export type PhotoDraft = { templateId: string; files: (File | null)[]; mode: "roles" | "dancers" | "files"; savedAt: number };
export function validPhotoDraft(draft: PhotoDraft, templateId: string, now = Date.now()) {
  return draft.templateId === templateId && Number.isFinite(draft.savedAt) && now >= draft.savedAt && now - draft.savedAt < TTL && ["roles", "dancers", "files"].includes(draft.mode) && Array.isArray(draft.files) && draft.files.length <= 6 && draft.files.some(Boolean) && draft.files.every(f => f === null || f instanceof Blob) && draft.files.reduce((sum, f) => sum + (f?.size ?? 0), 0) <= 4 * 1024 * 1024;
}
async function access<T>(operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  return new Promise(resolve => {
    let db: IDBDatabase | undefined;
    let done = false;
    const finish = (value: T | null) => { if (!done) { done = true; clearTimeout(timer); db?.close(); resolve(value); } };
    const timer = setTimeout(() => finish(null), 2000);
    try {
      const open = indexedDB.open(DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE);
      open.onerror = () => finish(null);
      open.onblocked = () => finish(null);
      open.onsuccess = () => {
        db = open.result;
        if (done) { db.close(); return; }
        const tx = db.transaction(STORE, "readwrite");
        let value: T | null = null;
        const request = operation(tx.objectStore(STORE));
        request.onsuccess = () => { value = request.result; };
        tx.oncomplete = () => finish(value);
        tx.onerror = tx.onabort = () => finish(null);
      };
    } catch { finish(null); }
  });
}
export async function savePhotoDraft(orderId: string, input: Omit<PhotoDraft, "savedAt"> & { savedAt?: number }) {
  const draft: PhotoDraft = { ...input, savedAt: input.savedAt ?? Date.now() };
  if (!validPhotoDraft(draft, draft.templateId)) return;
  // Only one checkout draft is retained, limiting private data left on a shared device.
  await access(store => { store.clear(); return store.put(draft, orderId); });
}
export async function loadPhotoDraft(orderId: string, templateId: string) {
  const draft = await access<PhotoDraft>(store => store.get(orderId));
  if (!draft || !validPhotoDraft(draft, templateId)) { await deletePhotoDraft(orderId); return null; }
  return draft;
}
export async function deletePhotoDraft(orderId: string) { await access(store => store.delete(orderId)); }
