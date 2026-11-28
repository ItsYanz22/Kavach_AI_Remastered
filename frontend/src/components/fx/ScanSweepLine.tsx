/**
 * Kavach AI Remastered - Scan Sweep Line
 * Phase 4 / F2 — Precise 1px hairline that sweeps active inspection containers.
 * Quiet Armor rule: No giant glowing cards or blur shadows. Only a calm, sharp sweep.
 */

import React from "react";
import { useAiState } from "@/features/motion/aiStateStore";

interface ScanSweepLineProps {
  active?: boolean;
}

export function ScanSweepLine({ active }: ScanSweepLineProps) {
  const { status, motionTier } = useAiState();
  const isScanning = active ?? (status === "analysing");

  if (!isScanning) return null;

  if (motionTier === "STATIC") {
    // Under reduced motion: render a static subtle 1px border indicator
    return (
      <div
        className="absolute inset-0 pointer-events-none rounded-lg"
        style={{ border: "1px solid var(--signal-border)" }}
      />
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
      <div
        className="absolute left-0 right-0 h-[1px] animate-sweep"
        style={{
          backgroundColor: "var(--signal)",
          boxShadow: "0 -4px 12px var(--signal-dim)",
        }}
      />
    </div>
  );
}
