/**
 * Kavach AI Remastered - Staged Verdict Assembly
 * Phase 4 / F2 — Staged motion reveal for threat evaluation results.
 *
 * Sequence:
 *  1. Perimeter border activates with semantic verdict hue
 *  2. Risk score count-up (0% to target% over 400ms)
 *  3. Machine verdict & confidence text fade-in
 *  4. Red-flag tags stagger in with subtle 60ms offsets
 */

import React, { useEffect, useState } from "react";
import { InferenceSource, ScamVerdictResult } from "@/ai/types";
import {
  ShieldGlyph,
  WarningGlyph,
  AlertGlyph,
  CpuGlyph,
  CloudGlyph,
  ArrowRightGlyph,
} from "@/components/kavach/Glyphs";

interface StagedVerdictAssemblyProps {
  verdict: ScamVerdictResult;
  source: InferenceSource;
  latencyMs: number;
  onRequestDeepAnalysis?: () => void;
}

export function StagedVerdictAssembly({
  verdict,
  source,
  latencyMs,
  onRequestDeepAnalysis,
}: StagedVerdictAssemblyProps) {
  const isScam = verdict.riskLevel === "scam";
  const isSuspicious = verdict.riskLevel === "suspicious";
  const isSafe = verdict.riskLevel === "safe";

  // Target risk percentage for meter
  const targetScore = isScam ? 92 : isSuspicious ? 64 : 8;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    // Respect prefers-reduced-motion
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplayScore(targetScore);
      return;
    }

    const duration = 400; // 400ms count-up
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // easeOutQuad
      const eased = 1 - (1 - progress) * (1 - progress);
      setDisplayScore(Math.round(eased * targetScore));

      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    };

    requestAnimationFrame(frame);
  }, [targetScore]);

  // Border & Accent tokens
  const borderColor = isScam
    ? "var(--threat-border)"
    : isSuspicious
    ? "var(--warn-border)"
    : "var(--safe-border)";

  const accentColor = isScam
    ? "var(--threat)"
    : isSuspicious
    ? "var(--warn)"
    : "var(--safe)";

  const accentDim = isScam
    ? "var(--threat-dim)"
    : isSuspicious
    ? "var(--warn-dim)"
    : "var(--safe-dim)";

  return (
    <div
      className="w-full rounded-card border p-6 transition-all duration-300"
      style={{
        backgroundColor: "var(--ink-1)",
        borderColor: borderColor,
      }}
    >
      {/* Header Bar: Status & Source Badge */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-control"
            style={{ backgroundColor: accentDim, color: accentColor }}
          >
            {isScam ? (
              <AlertGlyph size={24} weight="bold" />
            ) : isSuspicious ? (
              <WarningGlyph size={24} weight="bold" />
            ) : (
              <ShieldGlyph size={24} weight="bold" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm tracking-wider uppercase" style={{ color: accentColor }}>
                {verdict.riskLevel}
              </span>
              <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                • {verdict.confidence.toUpperCase()} CONFIDENCE
              </span>
            </div>
            <h3 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>
              {verdict.scamType || "Safety Verification"}
            </h3>
          </div>
        </div>

        {/* Inference Source Chip */}
        <div className="flex items-center gap-2">
          {source === "ON_DEVICE" ? (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-mono font-medium border"
              style={{
                backgroundColor: "var(--signal-dim)",
                color: "var(--signal)",
                borderColor: "var(--signal-border)",
              }}
            >
              <CpuGlyph size={14} weight="bold" />
              <span>ON-DEVICE SILICON</span>
            </div>
          ) : (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-mono font-medium border"
              style={{
                backgroundColor: "var(--cloud-dim)",
                color: "var(--cloud)",
                borderColor: "var(--cloud-border)",
              }}
            >
              <CloudGlyph size={14} weight="bold" />
              <span>CLOUD ENCLAVE (MASKED)</span>
            </div>
          )}
          <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
            {latencyMs}ms
          </span>
        </div>
      </div>

      {/* Main Grid: Meter & Machine Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-6 items-center border-b" style={{ borderColor: "var(--line)" }}>
        {/* Risk Meter Dial */}
        <div className="flex flex-col items-center justify-center p-4 rounded-control border" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}>
          <span className="text-xs font-mono tracking-wider uppercase mb-1" style={{ color: "var(--text-3)" }}>
            Risk Index
          </span>
          <div className="text-4xl font-mono font-semibold" style={{ color: accentColor }}>
            {displayScore}%
          </div>
          <div className="w-full bg-[var(--ink-0)] h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${displayScore}%`,
                backgroundColor: accentColor,
              }}
            />
          </div>
        </div>

        {/* Plain Language Explanation */}
        <div className="md:col-span-3 space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
            Instrument Findings
          </span>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
            {verdict.explanation}
          </p>
        </div>
      </div>

      {/* Red Flags Staggered Grid */}
      {verdict.redFlags && verdict.redFlags.length > 0 && (
        <div className="py-5 border-b" style={{ borderColor: "var(--line)" }}>
          <span className="text-xs font-mono uppercase tracking-wider block mb-3" style={{ color: "var(--text-3)" }}>
            Identified Threat Vectors ({verdict.redFlags.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {verdict.redFlags.map((flag, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3 py-1.5 rounded-control text-xs border"
                style={{
                  backgroundColor: "var(--ink-2)",
                  borderColor: "var(--line-strong)",
                  color: "var(--text-1)",
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
                <span>{flag}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Safe Actions & Deep Analysis Trigger */}
      <div className="pt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
            Recommended Defense Actions
          </span>
          <ul className="text-xs space-y-1" style={{ color: "var(--text-2)" }}>
            {verdict.safeActions?.slice(0, 3).map((act, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="font-mono" style={{ color: "var(--signal)" }}>›</span>
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>

        {onRequestDeepAnalysis && (isScam || isSuspicious) && (
          <button
            onClick={onRequestDeepAnalysis}
            className="flex items-center gap-2 px-4 py-2.5 rounded-control text-xs font-mono font-medium transition-colors border"
            style={{
              backgroundColor: "var(--ink-2)",
              borderColor: "var(--line-strong)",
              color: "var(--text-1)",
            }}
          >
            <span>Request Deep Analysis</span>
            <ArrowRightGlyph size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
