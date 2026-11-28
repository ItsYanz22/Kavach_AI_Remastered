/**
 * Kavach AI Remastered - Cloud Firestore Data Access Layer
 * Phase 3 Task 2 — User-isolated document collections.
 *
 * CRITICAL PRIVACY RULE:
 * `users/{uid}/scans/{id}` contains METADATA ONLY:
 *  - riskLevel, scamType, inferenceSource, latencyMs, createdAt, characterCount
 *  - ZERO raw message text, ZERO prompt text, ZERO images are ever written to Firestore.
 *
 * Full text scan history is stored on the user's device in IndexedDB (`localScanHistory.ts`).
 */

import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
  updateDoc,
  increment,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { InferenceSource } from "@/ai/types";

export interface UserProfileDocument {
  uid: string;
  name: string;
  email: string;
  isAnonymous: boolean;
  xp: number;
  level: string;
  streak: number;
  security_score: number;
  createdAt: any;
  updatedAt: any;
}

export interface ScanMetadataDocument {
  id?: string;
  riskLevel: "safe" | "suspicious" | "scam";
  scamType: string;
  inferenceSource: InferenceSource;
  latencyMs: number;
  characterCount: number;
  createdAt: any;
}

export interface UserProgressDocument {
  moduleId: string;
  completed: boolean;
  score: number;
  completedAt: any;
}

export interface WarRoomSessionDocument {
  id?: string;
  scenarioId: string;
  scenarioType: string;
  score: number;
  dangerLevel: string;
  isTerminal: boolean;
  completedAt: any;
}

/**
 * 1. User Profile Management
 */
export async function getOrCreateUserProfile(
  uid: string,
  initialData: { email?: string; name?: string; isAnonymous?: boolean }
): Promise<UserProfileDocument> {
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data() as UserProfileDocument;
  }

  const newProfile: UserProfileDocument = {
    uid,
    name: initialData.name || (initialData.isAnonymous ? "Anonymous Defender" : "Cyber Defender"),
    email: initialData.email || "",
    isAnonymous: initialData.isAnonymous ?? true,
    xp: 0,
    level: "Recruit",
    streak: 1,
    security_score: 75,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

/**
 * 2. Scan Metadata Recording
 * GUARANTEE: Never writes raw message text or images to Firestore.
 */
export async function recordScanMetadata(
  uid: string,
  metadata: {
    riskLevel: "safe" | "suspicious" | "scam";
    scamType: string;
    inferenceSource: InferenceSource;
    latencyMs: number;
    characterCount: number;
  }
): Promise<string> {
  // Validate that no raw text is accidentally passed
  const safeData: ScanMetadataDocument = {
    riskLevel: metadata.riskLevel,
    scamType: metadata.scamType || "Unverified",
    inferenceSource: metadata.inferenceSource,
    latencyMs: metadata.latencyMs,
    characterCount: metadata.characterCount,
    createdAt: serverTimestamp(),
  };

  const scansCol = collection(db, "users", uid, "scans");
  const docRef = await addDoc(scansCol, safeData);
  return docRef.id;
}

/**
 * 3. Fetch Recent Scan Metadata for Dashboard
 */
export async function getRecentScanMetadata(
  uid: string,
  maxResults = 10
): Promise<ScanMetadataDocument[]> {
  try {
    const scansCol = collection(db, "users", uid, "scans");
    const q = query(scansCol, orderBy("createdAt", "desc"), limit(maxResults));
    const snap = await getDocs(q);

    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as ScanMetadataDocument[];
  } catch (err) {
    console.warn("[Firestore] Failed to fetch scan metadata:", err);
    return [];
  }
}

/**
 * 4. Lesson Progress Recording
 */
export async function recordLessonProgress(
  uid: string,
  moduleId: string,
  score: number
): Promise<void> {
  const progRef = doc(db, "users", uid, "progress", moduleId);
  await setDoc(
    progRef,
    {
      moduleId,
      completed: true,
      score,
      completedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * 5. War Room Simulation Recording
 */
export async function recordWarRoomSession(
  uid: string,
  session: {
    scenarioId: string;
    scenarioType: string;
    score: number;
    dangerLevel: string;
    isTerminal: boolean;
  }
): Promise<string> {
  const warRoomCol = collection(db, "users", uid, "warRoom");
  const docRef = await addDoc(warRoomCol, {
    ...session,
    completedAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * 6. XP and Security Score Update
 */
export async function updateUserXP(
  uid: string,
  xpDelta: number,
  newLevel?: string
): Promise<void> {
  const userRef = doc(db, "users", uid);
  const updates: any = {
    xp: increment(xpDelta),
    updatedAt: serverTimestamp(),
  };
  if (newLevel) {
    updates.level = newLevel;
  }
  await updateDoc(userRef, updates);
}
