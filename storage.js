/**
 * storage.js — Persistence layer.
 * Primary store: IndexedDB (works fully offline, larger capacity).
 * Fallback: localStorage, used automatically if IndexedDB is unavailable,
 * and always used for tiny synchronous values (e.g. active theme) so the
 * page can paint the correct theme before any async DB read resolves.
 * @module storage
 */

const DB_NAME = 'marriage-planner-pro';
const DB_VERSION = 1;
const STORE = 'kv';

/** @type {Promise<IDBDatabase>|null} */
let dbPromise = null;

function openDB(){
  if(dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if(!('indexedDB' in window)){ reject(new Error('IndexedDB not supported')); return; }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if(!db.objectStoreNames.contains(STORE)){
        db.createObjectStore(STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

/**
 * Get a value by key. Falls back to localStorage if IndexedDB fails.
 * @param {string} key
 * @returns {Promise<any|null>}
 */
export async function getItem(key){
  try{
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : null);
      req.onerror = () => reject(req.error);
    });
  }catch(e){
    const raw = localStorage.getItem('mpp:' + key);
    return raw ? JSON.parse(raw) : null;
  }
}

/**
 * Set a value by key.
 * @param {string} key @param {any} value
 * @returns {Promise<void>}
 */
export async function setItem(key, value){
  try{
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ key, value });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }catch(e){
    localStorage.setItem('mpp:' + key, JSON.stringify(value));
  }
}

/** Remove a key. @param {string} key */
export async function removeItem(key){
  try{
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }catch(e){ localStorage.removeItem('mpp:' + key); }
}

/** Return every {key, value} pair in the store — used by backup.js for export. */
export async function getAllItems(){
  try{
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }catch(e){
    return Object.keys(localStorage)
      .filter(k => k.startsWith('mpp:'))
      .map(k => ({ key: k.slice(4), value: JSON.parse(localStorage.getItem(k)) }));
  }
}

/* ---------- Synchronous helpers for tiny values (theme, font) ---------- */
/** @param {string} key @param {string} fallback */
export function getSync(key, fallback = null){
  return localStorage.getItem('mpp-sync:' + key) ?? fallback;
}
/** @param {string} key @param {string} value */
export function setSync(key, value){
  localStorage.setItem('mpp-sync:' + key, value);
}
