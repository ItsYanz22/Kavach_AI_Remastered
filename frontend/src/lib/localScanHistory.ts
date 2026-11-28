/**
 * Kavach AI Remastered - Local On-Device Scan Archive (IndexedDB)
 * Phase 3 Task 2 — Stores full text scan content strictly on this device.
 *
 * LABEL: "Stored on this device only"
 * Zero full message text is transmitted to Cloud Firestore.
 */

import { ScamVerdict, InferenceSource } from "@/ai/types";

export interface LocalScanRecord {
  id: string;
  rawText: string;
  verdict: ScamVerdict;
  inferenceSource: InferenceSource;
  latencyMs: number;
  timestamp: number;
  storedLocallyOnly: true;
}

const DB_NAME = "kavach_local_vault";
const STORE_NAME = "scan_history";
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not supported in this environment"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Saves a full scan record locally on this device.
 */
export async function saveLocalScanRecord(
  rawText: string,
  verdict: ScamVerdict,
  inferenceSource: InferenceSource,
  latencyMs: number
): Promise<LocalScanRecord> {
  const record: LocalScanRecord = {
    id: `local_scan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    rawText,
    verdict,
    inferenceSource,
    latencyMs,
    timestamp: Date.now(),
    storedLocallyOnly: true,
  };

  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);

      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("[LocalVault] Failed to save in IndexedDB, saving to localStorage fallback:", err);
    try {
      const existing = JSON.parse(localStorage.getItem("kavach_local_scans") || "[]");
      existing.unshift(record);
      localStorage.setItem("kavach_local_scans", JSON.stringify(existing.slice(0, 50)));
    } catch {}
    return record;
  }
}

/**
 * Retrieves all full scan records stored on this device.
 */
export async function getLocalScanRecords(limitCount = 20): Promise<LocalScanRecord[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const index = store.index("timestamp");
      const req = index.openCursor(null, "prev");
      const results: LocalScanRecord[] = [];

      req.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor && results.length < limitCount) {
          results.push(cursor.value);
          cursor.continue();
        } else {
          resolve(results);
        }
      };

      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    try {
      const stored = JSON.parse(localStorage.getItem("kavach_local_scans") || "[]");
      return stored.slice(0, limitCount);
    } catch {
      return [];
    }
  }
}

/**
 * Purges all on-device scan history upon user request.
 */
export async function clearLocalScanVault(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).clear();
  } catch {}
  localStorage.removeItem("kavach_local_scans");
}
