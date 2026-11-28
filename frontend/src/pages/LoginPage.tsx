/**
 * Kavach AI Remastered — Account Link Screen
 * F4 / Design Phase: "Quiet Armor"
 *
 * Auth model: anonymous-first. Users get an anonymous Firebase session
 * automatically. This page lets them link a Google account to sync progress
 * across devices. No email/password form.
 *
 * Rules enforced:
 * - No emoji as icons — all @phosphor-icons via Glyphs.tsx
 * - No drop shadows, gradients, or glassmorphism
 * - One accent: --signal (cyan)
 * - Loading, offline, and error states present
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "@/components/kavach/Logo";
import {
  ShieldGlyph,
  CheckGlyph,
  AlertGlyph,
  LockGlyph,
} from "@/components/kavach/Glyphs";
import { useAuth } from "@/auth/AuthContext";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, signInWithGoogle, isLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);
  const isOffline = !navigator.onLine;

  async function handleLinkGoogle() {
    setError(null);
    setLinking(true);
    try {
      await signInWithGoogle();
      navigate("/progress");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not link account. Try again."
      );
    } finally {
      setLinking(false);
    }
  }

  // If already linked, redirect
  if (!isLoading && user && !user.isAnonymous) {
    navigate("/progress");
    return null;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ backgroundColor: "var(--ink-0)", color: "var(--text-1)" }}
    >
      {/* ── OFFLINE BANNER ── */}
      {isOffline && (
        <div
          className="fixed top-0 left-0 right-0 px-4 py-2 font-mono text-xs uppercase tracking-widest text-center z-50"
          style={{ backgroundColor: "var(--threat-high)", color: "var(--ink-0)" }}
        >
          OFFLINE — Account linking unavailable.
        </div>
      )}

      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo variant="lockup" size={40} showSubtitle />
        </div>

        {/* Card */}
        <div
          className="rounded-card border p-8 space-y-6"
          style={{
            backgroundColor: "var(--ink-1)",
            borderColor: "var(--line)",
          }}
        >
          <div className="space-y-1">
            <h1 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>
              Link Your Account
            </h1>
            <p className="text-xs" style={{ color: "var(--text-2)" }}>
              Kavach starts with a local anonymous session. Link a Google account
              to back up your rank, XP, and progress across devices.
            </p>
          </div>

          {/* Current session info */}
          <div
            className="rounded-control border px-4 py-3 space-y-1"
            style={{ borderColor: "var(--line)", backgroundColor: "var(--ink-2)" }}
          >
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--text-3)" }}>
              Current Session
            </p>
            <div className="flex items-center gap-2">
              <LockGlyph size={14} />
              <span className="text-sm" style={{ color: "var(--text-1)" }}>
                {user?.name ?? "Anonymous Defender"}
              </span>
            </div>
            <p className="font-mono text-xs" style={{ color: "var(--text-3)" }}>
              Local only &mdash; XP and rank not synced
            </p>
          </div>

          {/* Error state */}
          {error && (
            <div
              className="rounded-control border px-4 py-3 flex items-start gap-2 text-xs"
              style={{
                borderColor: "var(--threat-high)",
                backgroundColor: "color-mix(in srgb, var(--threat-high) 10%, transparent)",
                color: "var(--threat-high)",
              }}
              role="alert"
            >
              <AlertGlyph size={14} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Link Google button */}
          <button
            onClick={handleLinkGoogle}
            disabled={linking || isOffline || isLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-control border font-mono text-sm uppercase tracking-wide transition-colors"
            style={{
              borderColor: "var(--signal)",
              backgroundColor: "color-mix(in srgb, var(--signal) 12%, transparent)",
              color: "var(--signal)",
              opacity: (linking || isOffline || isLoading) ? 0.5 : 1,
              cursor: (linking || isOffline || isLoading) ? "not-allowed" : "pointer",
            }}
            aria-busy={linking}
          >
            <ShieldGlyph size={16} />
            {linking ? "Linking…" : isOffline ? "Offline" : "Link with Google"}
          </button>

          {/* Skip */}
          <button
            onClick={() => navigate("/")}
            className="w-full text-center text-xs font-mono uppercase tracking-wide"
            style={{ color: "var(--text-3)" }}
          >
            Continue without linking
          </button>
        </div>

        {/* Privacy note */}
        <p className="text-center text-xs" style={{ color: "var(--text-3)" }}>
          Linking stores only your rank, XP, and achievement metadata in Firebase.
          No scan text ever leaves your device.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
