/**
 * Kavach AI Remastered — Telemetry & Routing Transparency
 * F4 / Design Phase: "Quiet Armor" settings/defense page.
 *
 * Shows:
 *  - Routing matrix (on-device vs cloud, plain-English)
 *  - Data sovereignty controls: wipe local vault, export metadata ledger
 *  - Settings: language toggle (en/hi), future feature flags via Switch
 *
 * Rules enforced:
 * - No emoji as icons — all @phosphor-icons via Glyphs.tsx
 * - No drop shadows, gradients, or glassmorphism
 * - One accent: --signal (cyan)
 * - Loading, offline, and error states present
 */

import React, { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  GearGlyph,
  LockGlyph,
  CpuGlyph,
  CloudGlyph,
  ShieldGlyph,
  AlertGlyph,
  CheckGlyph,
} from "@/components/kavach/Glyphs";
import { useAuth } from "@/auth/AuthContext";
import { clearLocalScanVault } from "@/lib/localScanHistory";

type LangCode = "en" | "hi";

const ROUTING_MATRIX = [
  {
    task: "Scam text verdict",
    onDevice: "Runs on Chrome Gemini Nano (Prompt API). No network request.",
    cloud: "Fallback to Gemini Cloud if on-device unavailable.",
    dataPolicy: "Full text stays in browser IndexedDB. Zero text to Firestore.",
  },
  {
    task: "URL structural analysis",
    onDevice: "Lexical engine — regex + punycode decode. Runs in-browser.",
    cloud: "Not applicable. No cloud call for URL check.",
    dataPolicy: "URL string not stored anywhere. Verdict metadata stored cloud-side (URL hash only).",
  },
  {
    task: "Deep analysis (scam text)",
    onDevice: "Not available — requires Gemini Pro context window.",
    cloud: "Sent to Gemini Cloud after user confirms redacted preview.",
    dataPolicy: "User approves redacted text before any cloud send. No raw PII transmitted.",
  },
  {
    task: "War Room multi-turn",
    onDevice: "Not available.",
    cloud: "Multi-turn Gemini Cloud. Fictional scenario script only — no user message.",
    dataPolicy: "Session debrief metadata recorded to Firestore. No raw dialogue stored.",
  },
  {
    task: "On-device quiz generation",
    onDevice: "Gemini Nano generates quiz from curated module. No network.",
    cloud: "Fallback: curated static questions used offline.",
    dataPolicy: "Quiz answers never stored.",
  },
];

const DefensePage: React.FC = () => {
  const { user, logout } = useAuth();
  const [lang, setLang] = useState<LangCode>(
    (localStorage.getItem("kavach_lang") as LangCode | null) ?? "en"
  );
  const [vaultWiped, setVaultWiped] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [wiping, setWiping] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [isOffline] = useState(!navigator.onLine);

  function handleLangToggle(next: boolean) {
    const code: LangCode = next ? "hi" : "en";
    setLang(code);
    localStorage.setItem("kavach_lang", code);
  }

  async function handleWipeVault() {
    if (!confirm("Permanently erase all locally stored scan history? This cannot be undone.")) return;
    setWiping(true);
    setVaultError(null);
    try {
      await clearLocalScanVault();
      setVaultWiped(true);
    } catch (e) {
      setVaultError(e instanceof Error ? e.message : "Failed to wipe vault.");
    } finally {
      setWiping(false);
    }
  }

  async function handleExportLedger() {
    if (!user) return;
    // Export metadata stub — in a real build this would pull from Firestore
    const ledger = {
      uid: user.uid,
      exportedAt: new Date().toISOString(),
      note: "Cloud metadata ledger — no raw scan text is included. Full text is in your browser only.",
      scans: [],
    };
    const blob = new Blob([JSON.stringify(ledger, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kavach-metadata-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportDone(true);
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "var(--ink-0)", color: "var(--text-1)" }}
    >
      {/* ── OFFLINE BANNER ── */}
      {isOffline && (
        <div
          className="w-full px-4 py-2 font-mono text-xs uppercase tracking-widest text-center"
          style={{ backgroundColor: "var(--threat-high)", color: "var(--ink-0)" }}
        >
          OFFLINE — Cloud profile actions unavailable.
        </div>
      )}

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">

        {/* ── PAGE HEADER ── */}
        <header className="flex items-center gap-3">
          <GearGlyph size={22} className="shrink-0" />
          <div>
            <h1 className="text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
              Telemetry &amp; Routing Transparency
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-2)" }}>
              Every routing decision this app makes, documented. Every data sovereignty control, here.
            </p>
          </div>
        </header>

        {/* ── ROUTING MATRIX ── */}
        <section>
          <h2
            className="font-mono text-xs uppercase tracking-widest mb-4"
            style={{ color: "var(--text-3)" }}
          >
            AI Routing Matrix
          </h2>
          <div
            className="rounded-card border overflow-hidden"
            style={{ borderColor: "var(--line)", backgroundColor: "var(--ink-1)" }}
          >
            <div
              className="grid font-mono text-xs uppercase tracking-wide px-4 py-2 border-b"
              style={{
                gridTemplateColumns: "1fr 1.5fr 1.5fr 1.5fr",
                borderColor: "var(--line)",
                color: "var(--text-3)",
              }}
            >
              <span>Task</span>
              <span className="flex items-center gap-1"><CpuGlyph size={12} /> On-Device</span>
              <span className="flex items-center gap-1"><CloudGlyph size={12} /> Cloud</span>
              <span className="flex items-center gap-1"><LockGlyph size={12} /> Data Policy</span>
            </div>
            {ROUTING_MATRIX.map((row, i) => (
              <div
                key={i}
                className="grid text-xs px-4 py-3 border-b last:border-0"
                style={{
                  gridTemplateColumns: "1fr 1.5fr 1.5fr 1.5fr",
                  borderColor: "var(--line)",
                  gap: "1rem",
                }}
              >
                <span
                  className="font-semibold"
                  style={{ color: "var(--text-1)" }}
                >
                  {row.task}
                </span>
                <span style={{ color: "var(--text-2)" }}>{row.onDevice}</span>
                <span style={{ color: "var(--text-2)" }}>{row.cloud}</span>
                <span style={{ color: "var(--signal)" }}>{row.dataPolicy}</span>
              </div>
            ))}
          </div>
          <p
            className="font-mono text-xs mt-2"
            style={{ color: "var(--text-3)" }}
          >
            * Cloud fallback always uses Firebase AI Logic with Vertex AI backend. No third-party LLM calls.
          </p>
        </section>

        <div className="h-px" style={{ backgroundColor: "var(--line)" }} />

        {/* ── DATA SOVEREIGNTY ── */}
        <section>
          <h2
            className="font-mono text-xs uppercase tracking-widest mb-4"
            style={{ color: "var(--text-3)" }}
          >
            Data Sovereignty Controls
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Wipe Local Vault */}
            <div
              className="rounded-card border p-5 space-y-3"
              style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)" }}
            >
              <div className="flex items-center gap-2">
                <ShieldGlyph size={16} />
                <span className="font-semibold text-sm" style={{ color: "var(--text-1)" }}>
                  Erase Local Vault
                </span>
              </div>
              <p className="text-xs" style={{ color: "var(--text-2)" }}>
                Deletes all full-text scan records from this browser's IndexedDB.
                Cloud metadata is unaffected. This is irreversible.
              </p>
              {vaultWiped ? (
                <div
                  className="flex items-center gap-2 text-xs font-mono"
                  style={{ color: "var(--signal)" }}
                >
                  <CheckGlyph size={14} />
                  Local vault erased.
                </div>
              ) : vaultError ? (
                <div
                  className="flex items-center gap-2 text-xs font-mono"
                  style={{ color: "var(--threat-high)" }}
                >
                  <AlertGlyph size={14} />
                  {vaultError}
                </div>
              ) : (
                <button
                  onClick={handleWipeVault}
                  disabled={wiping}
                  className="px-4 py-1.5 rounded-control border text-xs font-mono uppercase tracking-wide transition-colors"
                  style={{
                    borderColor: "var(--threat-high)",
                    color: "var(--threat-high)",
                    backgroundColor: "transparent",
                    opacity: wiping ? 0.5 : 1,
                    cursor: wiping ? "not-allowed" : "pointer",
                  }}
                  aria-busy={wiping}
                >
                  {wiping ? "Erasing…" : "Erase Local Vault"}
                </button>
              )}
            </div>

            {/* Export Metadata Ledger */}
            <div
              className="rounded-card border p-5 space-y-3"
              style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)" }}
            >
              <div className="flex items-center gap-2">
                <LockGlyph size={16} />
                <span className="font-semibold text-sm" style={{ color: "var(--text-1)" }}>
                  Export Metadata Ledger
                </span>
              </div>
              <p className="text-xs" style={{ color: "var(--text-2)" }}>
                Downloads your cloud scan metadata as JSON. Contains verdict and timestamp only —
                no raw message text is ever written to the cloud.
              </p>
              {exportDone ? (
                <div
                  className="flex items-center gap-2 text-xs font-mono"
                  style={{ color: "var(--signal)" }}
                >
                  <CheckGlyph size={14} />
                  Download started.
                </div>
              ) : (
                <button
                  onClick={handleExportLedger}
                  disabled={!user || isOffline}
                  className="px-4 py-1.5 rounded-control border text-xs font-mono uppercase tracking-wide transition-colors"
                  style={{
                    borderColor: "var(--line-strong)",
                    color: "var(--text-2)",
                    backgroundColor: "transparent",
                    opacity: (!user || isOffline) ? 0.4 : 1,
                    cursor: (!user || isOffline) ? "not-allowed" : "pointer",
                  }}
                  aria-disabled={!user || isOffline}
                >
                  {isOffline ? "Offline" : "Download JSON"}
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="h-px" style={{ backgroundColor: "var(--line)" }} />

        {/* ── SETTINGS ── */}
        <section>
          <h2
            className="font-mono text-xs uppercase tracking-widest mb-4"
            style={{ color: "var(--text-3)" }}
          >
            Settings
          </h2>
          <div
            className="rounded-card border divide-y"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line)",
              divideColor: "var(--line)",
            }}
          >
            {/* Language toggle */}
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>
                  Interface Language
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-2)" }}>
                  Currently: <span className="font-mono">{lang === "en" ? "English" : "Hindi (beta)"}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs" style={{ color: "var(--text-3)" }}>EN</span>
                <Switch
                  checked={lang === "hi"}
                  onCheckedChange={handleLangToggle}
                  aria-label="Toggle interface language between English and Hindi"
                />
                <span className="font-mono text-xs" style={{ color: "var(--text-3)" }}>HI</span>
              </div>
            </div>

            {/* Reduced motion note */}
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>
                  Motion Tier
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-2)" }}>
                  Automatically set by OS{" "}
                  <span className="font-mono">prefers-reduced-motion</span>.
                  STATIC tier disables all canvas animations.
                </p>
              </div>
              <span
                className="font-mono text-xs px-2 py-0.5 rounded-full border"
                style={{ borderColor: "var(--line-strong)", color: "var(--text-2)" }}
              >
                {typeof window !== "undefined" &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "STATIC"
                  : "FULL"}
              </span>
            </div>
          </div>
        </section>

        {/* ── ACCOUNT ── */}
        {user && (
          <>
            <div className="h-px" style={{ backgroundColor: "var(--line)" }} />
            <section>
              <h2
                className="font-mono text-xs uppercase tracking-widest mb-4"
                style={{ color: "var(--text-3)" }}
              >
                Account
              </h2>
              <div
                className="rounded-card border p-5 flex items-center justify-between"
                style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)" }}
              >
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>
                    {user.isAnonymous ? "Anonymous Defender" : user.name}
                  </p>
                  <p className="font-mono text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                    {user.isAnonymous ? "Local session — no cloud account" : user.email}
                  </p>
                </div>
                <button
                  onClick={logout}
                  disabled={isOffline}
                  className="px-3 py-1.5 rounded-control border text-xs font-mono uppercase tracking-wide transition-colors"
                  style={{
                    borderColor: "var(--line-strong)",
                    color: "var(--text-3)",
                    backgroundColor: "transparent",
                    opacity: isOffline ? 0.4 : 1,
                  }}
                >
                  Sign Out
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default DefensePage;
