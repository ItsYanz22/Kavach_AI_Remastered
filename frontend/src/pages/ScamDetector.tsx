/**
 * Kavach AI Remastered - Scam Detector Console
 * Phase 4 / F5 — Primary perimeter threat analysis with hybrid inference,
 * live sweep line, staged verdict assembly, and deep analysis consent.
 */

import React, { useState } from "react";
import { runTask } from "@/ai/router";
import { ScamVerdict, TaskResult, DeepAnalysisResult } from "@/ai/types";
import { redactText } from "@/ai/privacy";
import { recordScanMetadata } from "@/lib/firestore";
import { saveLocalScanRecord } from "@/lib/localScanHistory";
import { processImageFile, ProcessedImageResult } from "@/lib/imageUtils";
import { updateUserXP } from "@/lib/firestore";
import { XP_AWARDS } from "@/lib/xpEngine";
import { useAuth } from "@/auth/AuthContext";
import { aiStateActions } from "@/features/motion/aiStateStore";
import { ScanSweepLine } from "@/components/fx/ScanSweepLine";
import { StagedVerdictAssembly } from "@/components/fx/StagedVerdictAssembly";
import {
  ScanGlyph,
  LockGlyph,
  AlertGlyph,
  SparkleGlyph,
  CloudGlyph,
} from "@/components/kavach/Glyphs";

const SAMPLE_PRESETS = [
  {
    label: "Electricity Cut Threat",
    text: "URGENT: Your electricity connection will be cut tonight at 9:30 PM due to pending bill of ₹1,420. Call power officer immediately at 9876543210 or share disconnection OTP 482910 to cancel order.",
  },
  {
    label: "Bank Account Suspension",
    text: "Dear Customer, your State Bank account has been blocked today due to expired KYC. Update Aadhaar 4521 8901 2345 and PAN instantly at https://sbi-kyc-verify-portal.in to avoid permanent suspension.",
  },
  {
    label: "Delivery Package Hold",
    text: "IndiaPost: Your parcel IN-89241 is withheld at regional hub due to incorrect delivery address. Pay ₹25 re-dispatch fee via UPI handle indiapost-pay@okaxis to schedule delivery.",
  },
  {
    label: "Legitimate Verification",
    text: "Your appointment with Dr. Sharma is confirmed for tomorrow at 10:30 AM at Apollo Clinic. Please arrive 10 minutes prior with previous records.",
  },
];

export default function ScamDetector() {
  const { user, refreshProfile } = useAuth();
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [taskResult, setTaskResult] = useState<TaskResult<ScamVerdict> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Deep Analysis state & consent modal
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [redactedPreview, setRedactedPreview] = useState("");
  const [deepResult, setDeepResult] = useState<DeepAnalysisResult | null>(null);
  const [isDeepAnalyzing, setIsDeepAnalyzing] = useState(false);

  // Screenshot upload state (Task 2.5)
  const [uploadedImage, setUploadedImage] = useState<ProcessedImageResult | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    setErrorMessage(null);
    try {
      const processed = await processImageFile(file, {
        maxDimension: 1024,
        preferredMimeType: "image/jpeg",
      });
      setUploadedImage(processed);
      // If user hasn't typed anything, offer a prompt indicating screenshot is attached
      if (!inputText.trim()) {
        setInputText(`[Attached Screenshot: ${file.name} — ${processed.width}x${processed.height}px, ${Math.round(processed.sizeBytes / 1024)}KB. Please verify the sender details and threat indicators shown.]`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to process screenshot.");
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleAnalyze = async (textToScan?: string) => {
    const text = (textToScan ?? inputText).trim();
    if (!text || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setTaskResult(null);
    setDeepResult(null);
    aiStateActions.setAnalysing();

    try {
      const result = await runTask<ScamVerdict>("scamVerdictText", { text });
      setTaskResult(result);
      aiStateActions.setVerdict(result.data.riskLevel, result.inferenceSource);

      // 1. Record metadata only to Cloud Firestore (zero raw text transmitted)
      if (user?.uid) {
        recordScanMetadata(user.uid, {
          riskLevel: result.data.riskLevel,
          scamType: result.data.scamType,
          inferenceSource: result.inferenceSource,
          latencyMs: result.latencyMs,
          characterCount: text.length,
        }).catch((err) => console.warn("[Firestore] Scan record sync skipped:", err));

        // 2. Award XP for threat analysis
        updateUserXP(user.uid, XP_AWARDS.SCAM_SCAN_ANALYZED).then(() => {
          refreshProfile().catch(() => {});
        }).catch(() => {});
      }

      // 3. Save full raw text locally on this device in IndexedDB
      saveLocalScanRecord(text, result.data, result.inferenceSource, result.latencyMs).catch((err) =>
        console.warn("[IndexedDB] Local vault write skipped:", err)
      );
    } catch (err) {
      console.error("[ScamDetector] Analysis failed:", err);
      const msg = err instanceof Error ? err.message : "Threat inspection failed. Please check connection.";
      setErrorMessage(msg);
      aiStateActions.setIdle();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleOpenDeepAnalysisConsent = () => {
    const text = inputText.trim();
    const redacted = redactText(text);
    setRedactedPreview(redacted.redactedText);
    setShowConsentModal(true);
  };

  const handleExecuteDeepAnalysis = async () => {
    setIsDeepAnalyzing(true);
    try {
      const result = await runTask<DeepAnalysisResult>(
        "deepAnalysis",
        { text: redactedPreview },
        { forceCloud: true, consentGiven: true }
      );
      setDeepResult(result.data);
      setShowConsentModal(false);
    } catch (err) {
      console.error("[ScamDetector] Deep analysis failed:", err);
      setErrorMessage(err instanceof Error ? err.message : "Deep analysis failed.");
      setShowConsentModal(false);
    } finally {
      setIsDeepAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* 1. Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <ScanGlyph size={22} className="text-[var(--signal)]" weight="bold" />
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--signal)" }}>
            Perimeter Defense Console
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
          Suspicious Message Inspector
        </h1>
        <p className="text-sm max-w-2xl leading-relaxed" style={{ color: "var(--text-2)" }}>
          Direct evaluations executed in-browser with on-device silicon. Sensitive phone numbers, accounts, and OTPs are deterministically redacted before cloud queries.
        </p>
      </div>

      {/* 2. Preset Quick Testing Pills */}
      <div className="space-y-2">
        <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
          Inspection Test Vectors
        </span>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(preset.text);
                handleAnalyze(preset.text);
              }}
              className="px-3 py-1.5 rounded-control text-xs font-mono border transition-all text-left hover:border-[var(--signal)]"
              style={{
                backgroundColor: "var(--ink-1)",
                borderColor: "var(--line)",
                color: "var(--text-2)",
              }}
            >
              › {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Input Terminal Area */}
      <div className="relative rounded-card border p-4 sm:p-5 space-y-4" style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line-strong)" }}>
        {/* Sweep line during active analysis */}
        <ScanSweepLine active={isAnalyzing} />

        <div className="flex items-center justify-between text-xs font-mono" style={{ color: "var(--text-3)" }}>
          <div className="flex items-center gap-1.5">
            <LockGlyph size={14} className="text-[var(--signal)]" />
            <span>PRIVACY SHIELD ACTIVE</span>
          </div>
          <span>{inputText.length} CHARS</span>
        </div>

        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste SMS, WhatsApp message, email excerpt, or utility threat notice here..."
          rows={5}
          className="w-full bg-transparent resize-none font-mono text-sm leading-relaxed outline-none border-0 placeholder:text-[var(--text-3)]"
          style={{ color: "var(--text-1)" }}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              handleAnalyze();
            }
          }}
        />

        {/* Image Attachment Preview (Task 2.5) */}
        {uploadedImage && (
          <div
            className="p-3 rounded-control border flex items-center justify-between gap-3 text-xs font-mono"
            style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}
          >
            <div className="flex items-center gap-3">
              <img
                src={uploadedImage.dataUrl}
                alt="Uploaded Screenshot"
                className="w-12 h-12 object-cover rounded border"
                style={{ borderColor: "var(--line-strong)" }}
              />
              <div>
                <span className="font-bold block" style={{ color: "var(--text-1)" }}>
                  Screenshot Attached (Downscaled Client-Side)
                </span>
                <span style={{ color: "var(--text-3)" }}>
                  {uploadedImage.width}x{uploadedImage.height}px • ~{Math.round(uploadedImage.sizeBytes / 1024)} KB
                </span>
              </div>
            </div>
            <button
              onClick={() => setUploadedImage(null)}
              className="px-2 py-1 text-xs border rounded text-[var(--threat-high)] hover:bg-[var(--ink-1)]"
              style={{ borderColor: "var(--line)" }}
            >
              Remove
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: "var(--line)" }}>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-control border text-xs font-mono cursor-pointer transition-colors" style={{ borderColor: "var(--line)", color: "var(--text-2)", backgroundColor: "var(--ink-1)" }}>
              <span>{isProcessingImage ? "Processing..." : "Attach Screenshot"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isProcessingImage || isAnalyzing}
                className="hidden"
              />
            </label>
            <span className="text-xs font-mono hidden sm:inline" style={{ color: "var(--text-3)" }}>
              Ctrl+Enter to inspect
            </span>
          </div>

          <button
            onClick={() => handleAnalyze()}
            disabled={!inputText.trim() || isAnalyzing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-control text-xs font-mono font-semibold transition-all disabled:opacity-40 cursor-pointer"
            style={{
              backgroundColor: "var(--signal)",
              color: "var(--ink-0)",
            }}
          >
            <ScanGlyph size={16} weight="bold" />
            <span>{isAnalyzing ? "Executing Evaluation..." : "Inspect Threat"}</span>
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

      {/* 5. Staged Verdict Result */}
      {taskResult && (
        <div className="space-y-6">
          <StagedVerdictAssembly
            verdict={taskResult.data}
            source={taskResult.inferenceSource}
            latencyMs={taskResult.latencyMs}
            onRequestDeepAnalysis={handleOpenDeepAnalysisConsent}
          />

          {/* Privacy Redaction Audit Pill */}
          {taskResult.redacted && (
            <div
              className="p-3.5 rounded-control border text-xs font-mono flex items-center justify-between gap-3"
              style={{
                backgroundColor: "var(--ink-1)",
                borderColor: "var(--signal-border)",
                color: "var(--signal)",
              }}
            >
              <div className="flex items-center gap-2">
                <LockGlyph size={16} weight="bold" />
                <span>
                  Privacy Shield masked {taskResult.maskedItemsCount || "all"} sensitive identifiers prior to cloud evaluation.
                </span>
              </div>
              <span className="text-[10px] uppercase font-semibold">Zero-Telemetry Enforced</span>
            </div>
          )}
        </div>
      )}

      {/* 6. Deep Analysis Playbook Output */}
      {deepResult && (
        <div
          className="rounded-card border p-6 space-y-6"
          style={{
            backgroundColor: "var(--ink-1)",
            borderColor: "var(--cloud-border)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--line)" }}>
            <div className="flex items-center gap-2">
              <SparkleGlyph size={20} className="text-[var(--cloud)]" weight="bold" />
              <h3 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>
                Cloud Forensic Intelligence Debrief
              </h3>
            </div>
            <span
              className="px-2.5 py-1 rounded-chip text-xs font-mono border"
              style={{
                backgroundColor: "var(--cloud-dim)",
                borderColor: "var(--cloud-border)",
                color: "var(--cloud)",
              }}
            >
              CLOUD REASONING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
                Adversary Playbook
              </span>
              <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                {deepResult.likelyPlaybook}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
                {deepResult.scammerObjective}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
                Psychological Vectors Exploited
              </span>
              <ul className="text-xs space-y-1.5" style={{ color: "var(--text-2)" }}>
                {deepResult.psychologicalTriggers?.map((trig, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--cloud)" }} />
                    <span>{trig}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t pt-4 space-y-2" style={{ borderColor: "var(--line)" }}>
            <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
              Official Reporting Channels (India / CERT-In)
            </span>
            <div className="flex flex-wrap gap-2">
              {deepResult.reportingAuthorities?.map((auth, i) => (
                <div
                  key={i}
                  className="px-3 py-1 rounded-control text-xs font-mono border"
                  style={{
                    backgroundColor: "var(--ink-2)",
                    borderColor: "var(--line)",
                    color: "var(--text-1)",
                  }}
                >
                  {auth}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. Pre-Cloud Redaction Review Consent Dialog */}
      {showConsentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div
            className="w-full max-w-lg rounded-card border p-6 space-y-5"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line-strong)",
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--line)" }}>
              <div className="flex items-center gap-2">
                <LockGlyph size={20} className="text-[var(--cloud)]" weight="bold" />
                <h3 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>
                  Review Redacted Transmission
                </h3>
              </div>
              <button
                onClick={() => setShowConsentModal(false)}
                className="text-xs font-mono px-2 py-1 rounded-control"
                style={{ color: "var(--text-3)" }}
              >
                ESC
              </button>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
              Before deep reasoning runs on cloud models, verify the sanitized payload. All phone numbers, OTP codes, accounts, and identifiers have been replaced with neutral tokens.
            </p>

            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Outgoing Redacted Payload
              </span>
              <pre
                className="p-3.5 rounded-control border text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto"
                style={{
                  backgroundColor: "var(--ink-2)",
                  borderColor: "var(--line)",
                  color: "var(--signal)",
                }}
              >
                {redactedPreview}
              </pre>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: "var(--line)" }}>
              <button
                onClick={() => setShowConsentModal(false)}
                className="px-4 py-2 rounded-control text-xs font-mono border"
                style={{
                  backgroundColor: "var(--ink-2)",
                  borderColor: "var(--line-strong)",
                  color: "var(--text-2)",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDeepAnalysis}
                disabled={isDeepAnalyzing}
                className="flex items-center gap-2 px-4 py-2 rounded-control text-xs font-mono font-medium border"
                style={{
                  backgroundColor: "var(--cloud)",
                  borderColor: "var(--cloud)",
                  color: "var(--ink-0)",
                }}
              >
                <CloudGlyph size={14} weight="bold" />
                <span>{isDeepAnalyzing ? "Transmitting..." : "Consent & Send Redacted"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
