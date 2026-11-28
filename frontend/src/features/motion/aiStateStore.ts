/**
 * Kavach AI Remastered - AI State Store & Motion Controller
 * Phase 4 / F2 — Subscribes to router lifecycle events and coordinates
 * reactive background, sweep line, and verdict assembly.
 */

import { useSyncExternalStore } from "react";
import { InferenceSource } from "@/ai/types";

export type AiStatusState =
  | "idle"
  | "preparing"
  | "analysing"
  | "verdict"
  | "cloud-consent"
  | "offline";

export type MotionTier = "FULL" | "LOW-POWER" | "STATIC";

export type VerdictTone = "safe" | "suspicious" | "scam";

export interface AiStateSnapshot {
  status: AiStatusState;
  downloadProgress: number; // 0 to 100
  verdictTone: VerdictTone | null;
  activeSource: InferenceSource | null;
  motionTier: MotionTier;
  isOffline: boolean;
}

// Initial state
let currentSnapshot: AiStateSnapshot = {
  status: "idle",
  downloadProgress: 0,
  verdictTone: null,
  activeSource: null,
  motionTier: typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? "STATIC"
    : "FULL",
  isOffline: typeof navigator !== "undefined" ? !navigator.onLine : false,
};

// Listeners
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

// Subscribe function for React 18+ useSyncExternalStore
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AiStateSnapshot {
  return currentSnapshot;
}

/**
 * Public State Mutators
 */
export const aiStateActions = {
  setIdle() {
    currentSnapshot = {
      ...currentSnapshot,
      status: currentSnapshot.isOffline ? "offline" : "idle",
      verdictTone: null,
      activeSource: null,
    };
    emitChange();
  },

  setPreparing(progress: number) {
    currentSnapshot = {
      ...currentSnapshot,
      status: "preparing",
      downloadProgress: Math.max(0, Math.min(100, progress)),
    };
    emitChange();
  },

  setAnalysing(source?: InferenceSource) {
    currentSnapshot = {
      ...currentSnapshot,
      status: "analysing",
      activeSource: source || null,
      verdictTone: null,
    };
    emitChange();
  },

  setVerdict(verdict: VerdictTone, source?: InferenceSource) {
    currentSnapshot = {
      ...currentSnapshot,
      status: "verdict",
      verdictTone: verdict,
      activeSource: source || currentSnapshot.activeSource,
    };
    emitChange();
  },

  setCloudConsent() {
    currentSnapshot = {
      ...currentSnapshot,
      status: "cloud-consent",
    };
    emitChange();
  },

  setOffline(offline: boolean) {
    currentSnapshot = {
      ...currentSnapshot,
      isOffline: offline,
      status: offline ? "offline" : currentSnapshot.status === "offline" ? "idle" : currentSnapshot.status,
    };
    emitChange();
  },

  setMotionTier(tier: MotionTier) {
    currentSnapshot = {
      ...currentSnapshot,
      motionTier: tier,
    };
    emitChange();
  },

  // Reset store for tests
  _resetForTesting() {
    currentSnapshot = {
      status: "idle",
      downloadProgress: 0,
      verdictTone: null,
      activeSource: null,
      motionTier: "FULL",
      isOffline: false,
    };
    emitChange();
  },
};

// Window online / offline listeners
if (typeof window !== "undefined") {
  window.addEventListener("online", () => aiStateActions.setOffline(false));
  window.addEventListener("offline", () => aiStateActions.setOffline(true));

  // Listen to prefers-reduced-motion
  try {
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionMedia.addEventListener?.("change", (e) => {
      if (e.matches) {
        aiStateActions.setMotionTier("STATIC");
      }
    });
  } catch {
    // Ignore in non-supporting test environments
  }
}

/**
 * React hook to consume reactive AI state
 */
export function useAiState(): AiStateSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
