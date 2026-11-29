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
export const listEntries = () =>
  transact("entries", "readonly", (s) => s.getAll());
export const writeEntry = (entry) =>
  transact("entries", "readwrite", (s) => s.put(entry));
// Add, rather than put, protects an existing confirmed original from retries.
export async function saveOnce(entry) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["entries", "drafts"], "readwrite");
    const s = tx.objectStore("entries");
    let result = entry;
    const read = s.get(entry.id);
    read.onsuccess = () => {
      if (read.result) result = read.result;
      else s.add(entry);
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
export const writeDraft = (draft) =>
  transact("drafts", "readwrite", (s) =>
    s.put({ id: "current", value: draft }),
  );
export const readDraft = () =>
  transact("drafts", "readonly", (s) => s.get("current"));
export const clearDraft = () =>
  transact("drafts", "readwrite", (s) => s.delete("current"));
export const removeEntry = (id) =>
  transact("entries", "readwrite", (s) => s.delete(id));
export async function resetAll() {
  await transact("entries", "readwrite", (s) => s.clear());
  await clearDraft();
}
