export type CreationDraft = { templateId: string; files: (File | null)[]; duration: number; resolution: string; aspect: string; mode: "credits" | "one_time"; speedTransport: string; savedAt: number };
const TTL = 24 * 60 * 60 * 1000;
export function validCreationDraft(d: CreationDraft, id: string, now = Date.now()) {
  return d?.templateId === id && Number.isFinite(d.savedAt) && d.savedAt <= now && now - d.savedAt < TTL && Array.isArray(d.files) && d.files.length <= 12 && d.files.every(f => f === null || f instanceof Blob) && d.files.reduce((sum, f) => sum + (f?.size ?? 0), 0) <= 40 * 1024 * 1024;
}
async function access<T>(run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  return new Promise(resolve => {
    let db: IDBDatabase | undefined; let done = false;
    const finish = (v: T | null) => { if (!done) { done = true; clearTimeout(timer); db?.close(); resolve(v); } };
    const timer = setTimeout(() => finish(null), 1500);
    try {
      const open = indexedDB.open("faceontrend-creation-drafts", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("drafts");
      open.onerror = open.onblocked = () => finish(null);
      open.onsuccess = () => {
        db = open.result; if (done) { db.close(); return; }
        const tx = db.transaction("drafts", "readwrite"); let result: T | null = null;
        const request = run(tx.objectStore("drafts")); request.onsuccess = () => { result = request.result; };
        tx.oncomplete = () => finish(result); tx.onerror = tx.onabort = () => finish(null);
      };
    } catch { finish(null); }
  });
}
export async function saveCreationDraft(draft: CreationDraft) {
  if (!validCreationDraft(draft, draft.templateId)) return false;
  const saved = await access(store => {
    const put = store.put(draft, draft.templateId);
    const all = store.getAll();
    all.onsuccess = () => {
      const rows = (all.result as CreationDraft[]).sort((a,b) => b.savedAt - a.savedAt);
      rows.forEach((row, i) => { if (i >= 5 || !validCreationDraft(row, row.templateId)) store.delete(row.templateId); });
    };
    return put;
  });
  return saved !== null;
}
export async function loadCreationDraft(id: string) {
  const draft = await access<CreationDraft>(store => store.get(id));
  if (!draft || !validCreationDraft(draft, id)) { await clearCreationDraft(id); return null; }
  return draft;
}
export async function clearCreationDraft(id: string) { await access(store => store.delete(id)); }
