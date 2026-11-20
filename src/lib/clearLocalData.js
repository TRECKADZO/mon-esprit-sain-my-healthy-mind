/**
 * Clears everything the app keeps on the device: local/session storage,
 * service worker caches and IndexedDB databases.
 * Used when an account is deleted so nothing stays on the phone.
 */
export async function clearLocalAppData() {
  try {
    localStorage.clear();
  } catch (e) {
    console.warn("[clearLocalAppData] localStorage:", e);
  }

  try {
    sessionStorage.clear();
  } catch (e) {
    console.warn("[clearLocalAppData] sessionStorage:", e);
  }

  try {
    if (typeof caches !== "undefined") {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch (e) {
    console.warn("[clearLocalAppData] caches:", e);
  }

  try {
    if (typeof indexedDB !== "undefined" && indexedDB.databases) {
      const databases = await indexedDB.databases();
      await Promise.all(
        databases.map(
          (db) =>
            db.name &&
            new Promise((resolve) => {
              const request = indexedDB.deleteDatabase(db.name);
              request.onsuccess = resolve;
              request.onerror = resolve;
              request.onblocked = resolve;
            })
        )
      );
    }
  } catch (e) {
    console.warn("[clearLocalAppData] indexedDB:", e);
  }
}

export default clearLocalAppData;