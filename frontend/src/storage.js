const DB_NAME = "promptforge-local";
const DB_VERSION = 1;
const DOCS_STORE = "docs";
const HISTORY_STORE = "history";

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(DOCS_STORE)) {
        db.createObjectStore(DOCS_STORE, { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains(HISTORY_STORE)) {
        db.createObjectStore(HISTORY_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function tx(storeName, mode, action) {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const result = action(store);

    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveDoc(doc) {
  return tx(DOCS_STORE, "readwrite", (store) => {
    store.put({
      ...doc,
      id: doc.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString()
    });
  });
}

export async function listDocs() {
  const db = await openDb();
  const transaction = db.transaction(DOCS_STORE, "readonly");
  const store = transaction.objectStore(DOCS_STORE);
  const docs = await requestToPromise(store.getAll());

  return docs.sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

export async function clearDocs() {
  return tx(DOCS_STORE, "readwrite", (store) => store.clear());
}

export async function saveHistory(item) {
  return tx(HISTORY_STORE, "readwrite", (store) => {
    store.put({
      ...item,
      id: item.id || crypto.randomUUID(),
      createdAt: new Date().toISOString()
    });
  });
}

export async function listHistory() {
  const db = await openDb();
  const transaction = db.transaction(HISTORY_STORE, "readonly");
  const store = transaction.objectStore(HISTORY_STORE);
  const items = await requestToPromise(store.getAll());

  return items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function clearHistory() {
  return tx(HISTORY_STORE, "readwrite", (store) => store.clear());
}
