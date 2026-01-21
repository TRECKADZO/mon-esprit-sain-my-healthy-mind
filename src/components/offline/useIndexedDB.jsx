import { useEffect, useState } from 'react';

const DB_NAME = 'MonEspritSainDB';
const DB_VERSION = 1;

const STORES = {
  moodEntries: 'moodEntries',
  assessments: 'assessments',
  goals: 'goals',
  notes: 'notes',
  syncQueue: 'syncQueue'
};

class IndexedDBManager {
  constructor() {
    this.db = null;
    this.initPromise = null;
  }

  async init() {
    if (this.initPromise) return this.initPromise;
    
    // Vérifier si IndexedDB est disponible
    if (typeof indexedDB === 'undefined') {
      console.warn('IndexedDB not available in this environment');
      return Promise.reject(new Error('IndexedDB not available'));
    }

    this.initPromise = new Promise((resolve, reject) => {
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          this.db = request.result;
          resolve(this.db);
        };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Mood Entries Store
        if (!db.objectStoreNames.contains(STORES.moodEntries)) {
          const moodStore = db.createObjectStore(STORES.moodEntries, { keyPath: 'id', autoIncrement: true });
          moodStore.createIndex('date', 'date', { unique: false });
          moodStore.createIndex('synced', 'synced', { unique: false });
          moodStore.createIndex('created_date', 'created_date', { unique: false });
        }

        // Assessments Store
        if (!db.objectStoreNames.contains(STORES.assessments)) {
          const assessmentStore = db.createObjectStore(STORES.assessments, { keyPath: 'id', autoIncrement: true });
          assessmentStore.createIndex('date', 'date', { unique: false });
          assessmentStore.createIndex('synced', 'synced', { unique: false });
        }

        // Goals Store
        if (!db.objectStoreNames.contains(STORES.goals)) {
          const goalsStore = db.createObjectStore(STORES.goals, { keyPath: 'id', autoIncrement: true });
          goalsStore.createIndex('synced', 'synced', { unique: false });
        }

        // Notes Store
        if (!db.objectStoreNames.contains(STORES.notes)) {
          const notesStore = db.createObjectStore(STORES.notes, { keyPath: 'id', autoIncrement: true });
          notesStore.createIndex('date', 'date', { unique: false });
          notesStore.createIndex('synced', 'synced', { unique: false });
        }

        // Sync Queue Store
        if (!db.objectStoreNames.contains(STORES.syncQueue)) {
          const syncStore = db.createObjectStore(STORES.syncQueue, { keyPath: 'id', autoIncrement: true });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
          syncStore.createIndex('priority', 'priority', { unique: false });
        }
      };
      } catch (error) {
        console.error('Error initializing IndexedDB:', error);
        reject(error);
      }
    });

    return this.initPromise;
  }

  async add(storeName, data) {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add({ ...data, synced: false, created_date: new Date().toISOString() });

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName, indexName, value) {
    try {
      await this.init();
    } catch (error) {
      console.error('IndexedDB init failed:', error);
      return [];
    }
    
    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        
        let request;
        if (indexName && value !== undefined && value !== null) {
          const index = store.index(indexName);
          // Utiliser IDBKeyRange pour chercher les valeurs false
          if (value === false || value === true) {
            const keyRange = IDBKeyRange.only(value);
            request = index.getAll(keyRange);
          } else {
            request = index.getAll(value);
          }
        } else {
          request = store.getAll();
        }

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => {
          console.error('IndexedDB getAll error:', request.error);
          resolve([]);
        };
      } catch (error) {
        console.error('IndexedDB transaction error:', error);
        resolve([]);
      }
    });
  }

  async update(storeName, data) {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, id) {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clear(storeName) {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getUnsyncedItems(storeName) {
    try {
      if (!this.db) {
        await this.init();
      }
      return this.getAll(storeName, 'synced', false);
    } catch (error) {
      console.error('Error getting unsynced items:', error);
      return [];
    }
  }
}

export const dbManager = new IndexedDBManager();

export function useIndexedDB(storeName) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    dbManager.init()
      .then(() => setIsReady(true))
      .catch((error) => {
        console.error('Failed to initialize IndexedDB:', error);
        setIsReady(false);
      });
  }, []);

  const add = async (data) => {
    return dbManager.add(storeName, data);
  };

  const getAll = async (indexName, value) => {
    return dbManager.getAll(storeName, indexName, value);
  };

  const update = async (data) => {
    return dbManager.update(storeName, data);
  };

  const remove = async (id) => {
    return dbManager.delete(storeName, id);
  };

  const getUnsynced = async () => {
    return dbManager.getUnsyncedItems(storeName);
  };

  return {
    isReady,
    add,
    getAll,
    update,
    remove,
    getUnsynced
  };
}

export { STORES };