/**
 * Kavach AI Remastered — Home / Landing
 * F4 / Design Phase: "Quiet Armor" hero screen.
 *
 * Rules enforced:
 * - No invented statistics, user counts, testimonials, or ratings
 * - Zero emoji used as icons — all @phosphor-icons via Glyphs.tsx
 * - No drop shadows, gradients, or glassmorphism
 * - One accent: --signal (cyan)
 * - Loading, offline, and error states present
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "@/components/kavach/Logo";
import {
  ShieldGlyph,
  ScanGlyph,
  LinkGlyph,
  BookGlyph,
  ArrowRightGlyph,
  CpuGlyph,
  CloudGlyph,
  LockGlyph,
} from "@/components/kavach/Glyphs";
import { checkOnDeviceAvailability } from "@/ai/deviceModel";

type DeviceStatus = "checking" | "available" | "downloadable" | "unavailable" | "offline";

function statusLabel(s: DeviceStatus): string {
  switch (s) {
    case "available":    return "On-device model ready";
    case "downloadable": return "On-device model: downloadable";
    case "unavailable":  return "Cloud mode only";
    case "offline":      return "Offline — local analysis only";
    default:             return "Detecting engine…";
  }
}

function statusColor(s: DeviceStatus): string {
  switch (s) {
    case "available":    return "var(--signal)";
    case "downloadable": return "var(--signal)";
    case "unavailable":  return "var(--text-2)";
    case "offline":      return "var(--threat-high)";
    default:             return "var(--text-3)";
  }
}

interface FeatureCard {
  glyph: React.ReactNode;
  label: string;
  description: string;
  cta: string;
  route: string;
}

const FEATURES: FeatureCard[] = [
  {
    glyph: <ScanGlyph size={22} />,
    label: "Scam Detector",
    description:
      "Paste any suspicious message — SMS, email, social DM — and get a verdict with risk breakdown. Full text stays on this device.",
    cta: "Open Detector",
    route: "/detector",
  },
  {
    glyph: <LinkGlyph size={22} />,
    label: "URL Forensics",
    description:
      "Structural analysis of any link: punycode, typosquats, excessive subdomains, and known redirect chains. No reputation database.",
    cta: "Check a Link",
    route: "/url-check",
  },
  {
    glyph: <BookGlyph size={22} />,
    label: "War Room",
    description:
      "Live scenario training against fictional attacker scripts. Build the muscle memory to identify pressure, urgency, and social engineering.",
    cta: "Enter War Room",
    route: "/war-room",
  },
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>("checking");
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    if (isOffline) {
      setDeviceStatus("offline");
      return;
    }
    setDeviceStatus("checking");
    checkOnDeviceAvailability()
      .then((s) => {
        const mapped: DeviceStatus =
          s === "readily"
            ? "available"
            : s === "downloadable" || s === "downloading"
            ? "downloadable"
            : "unavailable";
        setDeviceStatus(mapped);
      })
      .catch(() => setDeviceStatus("unavailable"));
  }, [isOffline]);

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "var(--ink-0)", color: "var(--text-1)" }}
    >
      {/* ── OFFLINE BANNER ── */}
      {isOffline && (
        <div
          className="w-full px-4 py-2 font-mono text-xs uppercase tracking-widest text-center"
          style={{
            backgroundColor: "var(--threat-high)",
            color: "var(--ink-0)",
          }}
        >
          OFFLINE — Cloud analysis unavailable. Local engine only.
        </div>
      )}

      {/* ══ HERO ══ */}
      <section
        className="relative flex flex-col items-center justify-center px-6 pt-20 pb-16 md:pt-28 md:pb-24"
      >
        {/* Logo mark */}
        <div className="mb-8">
        <Logo variant="mark" size={112} priority={true} />
        </div>

        <h1
          className="text-4xl md:text-5xl font-bold text-center leading-tight tracking-tight"
          style={{ color: "var(--text-1)" }}
        >
          Kavach AI
          <span
            className="ml-3 align-middle font-mono text-sm font-normal px-2 py-0.5 rounded-full border"
            style={{
              borderColor: "var(--signal)",
              color: "var(--signal)",
              verticalAlign: "middle",
            }}
          >
            REMASTERED
          </span>
        </h1>

        <p
          className="mt-4 text-base md:text-lg text-center max-w-xl leading-relaxed"
          style={{ color: "var(--text-2)" }}
        >
          Zero-telemetry scam defence.
          <br />
          Intelligence that runs in your silicon.
        </p>

        {/* Engine status pill */}
        <div
          className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono text-xs"
          style={{
            borderColor: "var(--line)",
            backgroundColor: "var(--ink-1)",
          }}
        >
          <span
            className="inline-block w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: statusColor(deviceStatus) }}
          />
          <span style={{ color: statusColor(deviceStatus) }}>
            {statusLabel(deviceStatus)}
          </span>
        </div>

        {/* Primary CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => navigate("/detector")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-control border font-mono text-sm font-semibold uppercase tracking-wider transition-colors"
            style={{
              backgroundColor: "var(--signal)",
              borderColor: "var(--signal)",
              color: "var(--ink-0)",
            }}
            aria-label="Open scam detector"
          >
            <ScanGlyph size={16} />
            Scan a Message
          </button>
          <button
            onClick={() => navigate("/learning")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-control border font-mono text-sm uppercase tracking-wider transition-colors"
            style={{
              borderColor: "var(--line-strong)",
              color: "var(--text-2)",
              backgroundColor: "transparent",
            }}
            aria-label="Open learning hub"
          >
            <BookGlyph size={16} />
            Learn &amp; Train
          </button>
        </div>
      </section>

      {/* ── HAIRLINE SEPARATOR ── */}
      <div className="mx-6 md:mx-12 h-px" style={{ backgroundColor: "var(--line)" }} />

      {/* ══ FEATURE CARDS ══ */}
      <section className="px-6 py-12 md:py-16 max-w-5xl mx-auto">
        <h2
          className="font-mono text-xs uppercase tracking-widest mb-8"
          style={{ color: "var(--text-3)" }}
        >
          Instrument Suite
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <article
              key={f.route}
              className="rounded-card border p-6 flex flex-col gap-4 transition-colors"
              style={{
                backgroundColor: "var(--ink-1)",
                borderColor: "var(--line)",
              }}
            >
              <div
                className="w-9 h-9 rounded-control border flex items-center justify-center"
                style={{
                  borderColor: "var(--line-strong)",
                  color: "var(--signal)",
                }}
                aria-hidden="true"
              >
                {f.glyph}
              </div>
              <div className="flex-1 space-y-1.5">
                <h3
                  className="font-semibold text-sm"
                  style={{ color: "var(--text-1)" }}
                >
                  {f.label}
                </h3>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--text-2)" }}
                >
                  {f.description}
                </p>
              </div>
              <button
                onClick={() => navigate(f.route)}
                className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider transition-colors w-fit"
                style={{ color: "var(--signal)" }}
                aria-label={f.cta}
              >
                {f.cta}
                <ArrowRightGlyph size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* ── HAIRLINE SEPARATOR ── */}
      <div className="mx-6 md:mx-12 h-px" style={{ backgroundColor: "var(--line)" }} />

      {/* ══ ARCHITECTURE FACTS ══ */}
      <section className="px-6 py-12 md:py-16 max-w-5xl mx-auto">
        <h2
          className="font-mono text-xs uppercase tracking-widest mb-8"
          style={{ color: "var(--text-3)" }}
        >
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: <CpuGlyph size={18} />,
              heading: "On-Device First",
              body: "Chrome Gemini Nano analyses text on your hardware. No network request is made for routine scans.",
            },
            {
              icon: <LockGlyph size={18} />,
              heading: "Local Vault",
              body: "Full scan text is stored only in your browser's IndexedDB. Cloud storage receives metadata only — no message content.",
            },
            {
              icon: <CloudGlyph size={18} />,
              heading: "Cloud Fallback",
              body: "If the on-device engine is unavailable, the router falls back to Gemini in the cloud. You see which source was used on every result.",
            },
          ].map((item) => (
            <div
              key={item.heading}
              className="rounded-card border p-5 flex gap-4"
              style={{
                backgroundColor: "var(--ink-1)",
                borderColor: "var(--line)",
              }}
            >
              <div
                className="mt-0.5 shrink-0"
                style={{ color: "var(--text-3)" }}
                aria-hidden="true"
              >
                {item.icon}
              </div>
              <div>
                <h3
                  className="font-semibold text-xs mb-1 uppercase tracking-wide"
                  style={{ color: "var(--text-1)" }}
                >
                  {item.heading}
                </h3>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--text-2)" }}
                >
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="border-t px-6 py-6 text-center font-mono text-xs"
        style={{
          borderColor: "var(--line)",
          color: "var(--text-3)",
        }}
      >
        Kavach AI Remastered &mdash; built for Firebase Hackathon &mdash; no real organisations, stats, or testimonials are shown.
      </footer>
    </div>
  );
};

export default HomePage;
