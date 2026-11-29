const DB_NAME = "voice-decision-journal-v1";
export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("entries", { keyPath: "id" });
      request.result.createObjectStore("drafts", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function transact(store, mode, operation) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = operation(tx.objectStore(store));
    tx.oncomplete = () => {
      db.close();
      resolve(request?.result);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(
        tx.error ||
          new Error("Storage could not finish. Your draft is still on screen."),
      );
    };
  });
}
// ArrayBuffers avoid Blob persistence limitations in some WebKit ports.
async function encode(value) {
  return { ...value, attachments: await Promise.all((value.attachments || []).map(async ({blob, ...item}) => ({...item, bytes: await blob.arrayBuffer(), mime: blob.type}))) };
}
function decode(value) {
  if (!value) return value;
  return {...value, attachments: (value.attachments || []).map(({bytes, mime, ...item}) => bytes ? {...item, blob: new Blob([bytes], {type:mime})} : item)};
}
export const listEntries = () =>
  transact("entries", "readonly", (s) => s.getAll()).then(items => items.map(decode));
export const writeEntry = async (entry) => {
  const stored = await encode(entry);
  return transact("entries", "readwrite", (s) => s.put(stored));
};
// Add, rather than put, protects an existing confirmed original from retries.
export async function saveOnce(entry) {
  const stored = await encode(entry);
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["entries", "drafts"], "readwrite");
    const s = tx.objectStore("entries");
    let result = entry;
    const read = s.get(entry.id);
    read.onsuccess = () => {
      if (read.result) result = decode(read.result);
      else s.add(stored);
      tx.objectStore("drafts").delete("current");
    };
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(tx.error || new Error("Unable to save. Try again."));
    };
  });
}
export const writeDraft = async (draft) => {
  const stored = await encode(draft);
  const db = await openDB();
  return new Promise((resolve, reject) => {
    // A delayed photo autosave must not recreate a draft after confirmation.
    const tx = db.transaction(["entries", "drafts"], "readwrite");
    const put = () => tx.objectStore("drafts").put({id:"current", value:stored});
    if (stored.id) {
      const existing = tx.objectStore("entries").get(stored.id);
      existing.onsuccess = () => { if (!existing.result) put(); };
    } else put();
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error || new Error("Draft storage failed")); };
  });
};
export const readDraft = () =>
  transact("drafts", "readonly", (s) => s.get("current")).then(d => d ? {...d,value:decode(d.value)} : d);
export const clearDraft = () =>
  transact("drafts", "readwrite", (s) => s.delete("current"));
export const removeEntry = (id) =>
  transact("entries", "readwrite", (s) => s.delete(id));
export async function resetAll() {
  await transact("entries", "readwrite", (s) => s.clear());
  await clearDraft();
}
