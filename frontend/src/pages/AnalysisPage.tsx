/**
 * Kavach AI Remastered - URL Forensic Analyzer Console
 * Phase 4 / F5 — Offline lexical URL heuristic analyzer with plain-language explanation.
 * Zero network queries, zero reputation lookups.
 */

import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { runTask } from "@/ai/router";
import { UrlCheckResult, TaskResult } from "@/ai/types";
import { updateUserXP } from "@/lib/firestore";
import { XP_AWARDS } from "@/lib/xpEngine";
import { useAuth } from "@/auth/AuthContext";
import { aiStateActions } from "@/features/motion/aiStateStore";
import { ScanSweepLine } from "@/components/fx/ScanSweepLine";
import {
  LinkGlyph,
  ShieldGlyph,
  WarningGlyph,
  AlertGlyph,
  CpuGlyph,
  InfoGlyph,
} from "@/components/kavach/Glyphs";

const SAMPLE_URLS = [
  {
    label: "Typo-squat Brand Anomaly",
    url: "https://secure-login-hdfcbank-verification.com/ebanking/auth",
  },
  {
    label: "IP Host + User Credentials",
    url: "http://root:admin2026@192.168.1.144:8080/portal/update",
  },
  {
    label: "Punycode Cyrillic Lookalike",
    url: "https://xn--pple-43d.com/account/security-check",
  },
  {
    label: "Legitimate Developer Domain",
    url: "https://developer.android.com/reference/kotlin/packages",
  },
];

export default function AnalysisPage() {
  const { user, refreshProfile } = useAuth();
  const location = useLocation();
  const [inputUrl, setInputUrl] = useState(location.state?.url || "");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [taskResult, setTaskResult] = useState<TaskResult<UrlCheckResult> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckUrl = async (urlToCheck?: string) => {
    const url = (urlToCheck ?? inputUrl).trim();
    if (!url || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setTaskResult(null);
    aiStateActions.setAnalysing();

    try {
      const result = await runTask<UrlCheckResult>("urlCheck", { url });
      setTaskResult(result);
      aiStateActions.setVerdict(result.data.riskLevel, result.inferenceSource);

      // Award XP for verifying a URL
      if (user?.uid) {
        updateUserXP(user.uid, XP_AWARDS.SAFE_URL_CHECKED).then(() => {
          refreshProfile().catch(() => {});
        }).catch(() => {});
      }
    } catch (err) {
      console.error("[UrlChecker] Inspection failed:", err);
      const msg = err instanceof Error ? err.message : "Lexical check failed.";
      setErrorMessage(msg);
      aiStateActions.setIdle();
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (location.state?.url) {
      handleCheckUrl(location.state.url);
    }
  }, [location.state]);

  const isScam = taskResult?.data.riskLevel === "scam";
  const isSuspicious = taskResult?.data.riskLevel === "suspicious";

  const statusColor = isScam
    ? "var(--threat)"
    : isSuspicious
    ? "var(--warn)"
    : "var(--safe)";

  const statusBorder = isScam
    ? "var(--threat-border)"
    : isSuspicious
    ? "var(--warn-border)"
    : "var(--safe-border)";

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* 1. Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <LinkGlyph size={22} className="text-[var(--signal)]" weight="bold" />
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--signal)" }}>
            Lexical Threat Inspector
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
          URL Forensic Heuristic Scanner
        </h1>
        <p className="text-sm max-w-2xl leading-relaxed" style={{ color: "var(--text-2)" }}>
          Deconstructs domain structure, punycode lookalike characters, IP hostnames, and deceptive brand positioning. Pure algorithmic evaluation without contacting target hosts.
        </p>
      </div>

      {/* 2. Preset Quick Testing Links */}
      <div className="space-y-2">
        <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
          Lexical Test Targets
        </span>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_URLS.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputUrl(sample.url);
                handleCheckUrl(sample.url);
              }}
              className="px-3 py-1.5 rounded-control text-xs font-mono border transition-all text-left hover:border-[var(--signal)]"
              style={{
                backgroundColor: "var(--ink-1)",
                borderColor: "var(--line)",
                color: "var(--text-2)",
              }}
            >
              › {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Input Terminal Area */}
      <div className="relative rounded-card border p-4 sm:p-5 space-y-4" style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line-strong)" }}>
        <ScanSweepLine active={isAnalyzing} />

        <div className="flex items-center justify-between text-xs font-mono" style={{ color: "var(--text-3)" }}>
          <div className="flex items-center gap-1.5">
            <ShieldGlyph size={14} className="text-[var(--signal)]" />
            <span>OFFLINE HEURISTIC PARSER</span>
          </div>
          <span>ZERO EXTERNAL QUERIES</span>
        </div>

        <input
          type="url"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          placeholder="https://example.com/login"
          className="w-full bg-transparent font-mono text-sm leading-relaxed outline-none border-b py-2 placeholder:text-[var(--text-3)]"
          style={{
            borderColor: "var(--line)",
            color: "var(--text-1)",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleCheckUrl();
            }
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
            Press Enter to evaluate URL syntax
          </span>

          <button
            onClick={() => handleCheckUrl()}
            disabled={!inputUrl.trim() || isAnalyzing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-control text-xs font-mono font-semibold transition-all disabled:opacity-40 cursor-pointer"
            style={{
              backgroundColor: "var(--signal)",
              color: "var(--ink-0)",
            }}
          >
            <LinkGlyph size={16} weight="bold" />
            <span>{isAnalyzing ? "Scanning Structure..." : "Check Link"}</span>
          </button>
        </div>
      </div>

      {/* 4. Error Display */}
      {errorMessage && (
        <div
          className="p-4 rounded-card border text-xs font-mono flex items-center gap-3"
          style={{
            backgroundColor: "var(--threat-dim)",
            borderColor: "var(--threat-border)",
            color: "var(--threat)",
          }}
        >
          <AlertGlyph size={18} weight="bold" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 5. Results Card */}
      {taskResult && (
        <div
          className="rounded-card border p-6 space-y-6 transition-all duration-300"
          style={{
            backgroundColor: "var(--ink-1)",
            borderColor: statusBorder,
          }}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--line)" }}>
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-control"
                style={{
                  backgroundColor: "var(--ink-2)",
                  color: statusColor,
                }}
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
                <span className="font-mono text-sm tracking-wider uppercase block" style={{ color: statusColor }}>
                  {taskResult.data.riskLevel}
                </span>
                <span className="text-xs font-mono truncate max-w-sm block" style={{ color: "var(--text-2)" }}>
                  {taskResult.data.url}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-mono border"
                style={{
                  backgroundColor: "var(--signal-dim)",
                  borderColor: "var(--signal-border)",
                  color: "var(--signal)",
                }}
              >
                <CpuGlyph size={14} weight="bold" />
                <span>LOCAL HEURISTIC ENGINE</span>
              </div>
              <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                {taskResult.latencyMs}ms
              </span>
            </div>
          </div>

          {/* Explanation */}
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
              Algorithmic Structural Assessment
            </span>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-1)" }}>
              {taskResult.data.plainExplanation}
            </p>
          </div>

          {/* Lexical Findings Breakdown */}
          {taskResult.data.lexicalFindings?.length > 0 && (
            <div className="space-y-3 border-t pt-4" style={{ borderColor: "var(--line)" }}>
              <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
                Syntactic Anomalies Detected ({taskResult.data.lexicalFindings.length})
              </span>
              <div className="space-y-2">
                {taskResult.data.lexicalFindings.map((finding, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-control border flex items-start justify-between gap-3 text-xs"
                    style={{
                      backgroundColor: "var(--ink-2)",
                      borderColor: "var(--line-strong)",
                    }}
                  >
                    <div className="space-y-1">
                      <span className="font-mono font-semibold" style={{ color: "var(--text-1)" }}>
                        {finding.rule}
                      </span>
                      <p style={{ color: "var(--text-2)" }}>{finding.description}</p>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold shrink-0"
                      style={{
                        backgroundColor:
                          finding.severity === "danger"
                            ? "var(--threat-dim)"
                            : finding.severity === "warn"
                            ? "var(--warn-dim)"
                            : "var(--ink-1)",
                        color:
                          finding.severity === "danger"
                            ? "var(--threat)"
                            : finding.severity === "warn"
                            ? "var(--warn)"
                            : "var(--text-2)",
                      }}
                    >
                      {finding.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mandatory Non-Reputation Disclaimer */}
          <div
            className="p-3.5 rounded-control border text-xs font-mono flex items-start gap-2.5"
            style={{
              backgroundColor: "var(--ink-2)",
              borderColor: "var(--line)",
              color: "var(--text-3)",
            }}
          >
            <InfoGlyph size={16} className="shrink-0 mt-0.5" />
            <span>{taskResult.data.disclaimer}</span>
          </div>
        </div>
      )}
    </div>
  );
}
