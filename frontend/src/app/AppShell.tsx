/**
 * Kavach AI Remastered - Quiet Armor Application Shell
 * Phase 4 / F4 — Top instrument bar, left tactical rail, and mobile bottom dock.
 */

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { useAiState, aiStateActions } from "@/features/motion/aiStateStore";
import { checkOnDeviceAvailability, isOnDevicePrepared, prepareDeviceModel } from "@/ai/deviceModel";
import { LiveField } from "@/components/fx/LiveField";
import { Logo } from "@/components/kavach/Logo";
import {
  ShieldGlyph,
  ScanGlyph,
  LinkGlyph,
  TerminalGlyph,
  BookGlyph,
  ChartGlyph,
  GearGlyph,
  CpuGlyph,
  CloudGlyph,
  AlertGlyph,
  InfoGlyph,
  CheckGlyph,
} from "@/components/kavach/Glyphs";

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string; weight?: "regular" | "bold" | "fill" }>;
}

const NAV_ITEMS: NavItem[] = [
  { path: "/detector", label: "Scam Detector", icon: ScanGlyph },
  { path: "/url-check", label: "URL Checker", icon: LinkGlyph },
  { path: "/war-room", label: "War Room", icon: TerminalGlyph },
  { path: "/learning", label: "Learning Hub", icon: BookGlyph },
  { path: "/progress", label: "Defense Ledger", icon: ChartGlyph },
  { path: "/settings", label: "Transparency", icon: GearGlyph },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user, signInWithGoogle } = useAuth();
  const { status, downloadProgress, isOffline } = useAiState();
  const [deviceStatus, setDeviceStatus] = useState<string>("checking...");
  const [showHardwareModal, setShowHardwareModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    checkOnDeviceAvailability().then((stat) => {
      setDeviceStatus(stat);
    });
  }, [location.pathname]);

  const isNanoReady = deviceStatus === "readily" || isOnDevicePrepared();

  const handleDownloadModel = async () => {
    setIsDownloading(true);
    aiStateActions.setPreparing(0);
    try {
      await prepareDeviceModel((progress) => {
        aiStateActions.setPreparing(progress);
      });
      setDeviceStatus("readily");
      aiStateActions.setIdle();
    } catch (err) {
      console.warn("[AppShell] Model initialization skipped:", err);
      aiStateActions.setIdle();
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col font-sans" style={{ backgroundColor: "var(--ink-0)", color: "var(--text-1)" }}>
      {/* Background Reactive Live Field */}
      <LiveField />

      {/* 1. Top Instrument Bar */}
      <header
        className="sticky top-0 z-40 h-14 w-full flex items-center justify-between px-4 sm:px-6 border-b backdrop-blur-md"
        style={{
          backgroundColor: "var(--ink-0)",
          borderColor: "var(--line)",
        }}
      >
        {/* Brand Lockup */}
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <Logo variant="mark" size={28} priority={true} />
            <span className="font-semibold text-sm tracking-tight hidden sm:inline" style={{ color: "var(--text-1)" }}>
              Kavach<span className="font-mono text-xs ml-1" style={{ color: "var(--signal)" }}>AI</span>
            </span>
          </Link>

          <span className="hidden md:inline-block h-3.5 w-[1px]" style={{ backgroundColor: "var(--line)" }} />
          <span className="hidden md:inline-block text-xs font-mono" style={{ color: "var(--text-3)" }}>
            INSTRUMENT PANEL
          </span>
        </div>

        {/* Right Telemetry Controls */}
        <div className="flex items-center gap-3">
          {/* Security Score Pill */}
          <Link
            to="/progress"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-mono border transition-colors"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line)",
              color: "var(--text-2)",
            }}
            title="Current Security Score"
          >
            <ShieldGlyph size={14} weight="bold" className="text-[var(--signal)]" />
            <span>SCORE:</span>
            <span className="font-semibold text-[var(--text-1)]">{user?.security_score ?? 75}</span>
          </Link>

          {/* Persistent Hybrid Status Chip */}
          <button
            onClick={() => setShowHardwareModal(true)}
            className="flex items-center gap-2 px-3 py-1 rounded-chip text-xs font-mono border transition-all cursor-pointer"
            style={{
              backgroundColor: isOffline
                ? "var(--ink-2)"
                : isNanoReady
                ? "var(--signal-dim)"
                : "var(--cloud-dim)",
              borderColor: isOffline
                ? "var(--line-strong)"
                : isNanoReady
                ? "var(--signal-border)"
                : "var(--cloud-border)",
              color: isOffline
                ? "var(--text-3)"
                : isNanoReady
                ? "var(--signal)"
                : "var(--cloud)",
            }}
            title="Inspect Hybrid Routing Status"
          >
            {isOffline ? (
              <>
                <AlertGlyph size={13} weight="bold" />
                <span>OFFLINE MODE</span>
              </>
            ) : status === "preparing" ? (
              <>
                <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: "var(--signal)" }} />
                <span>DOWNLOADING {downloadProgress}%</span>
              </>
            ) : isNanoReady ? (
              <>
                <CpuGlyph size={14} weight="bold" />
                <span className="hidden sm:inline">ON-DEVICE READY</span>
                <span className="sm:hidden">ON-DEVICE</span>
              </>
            ) : (
              <>
                <CloudGlyph size={14} weight="bold" />
                <span className="hidden sm:inline">CLOUD PRIVACY SHIELD</span>
                <span className="sm:hidden">CLOUD</span>
              </>
            )}
          </button>

          {/* Auth Button */}
          {user?.isAnonymous ? (
            <button
              onClick={() => signInWithGoogle()}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-control text-xs font-mono border transition-colors"
              style={{
                backgroundColor: "var(--ink-2)",
                borderColor: "var(--line-strong)",
                color: "var(--text-2)",
              }}
              title="Link Google account to preserve XP across devices"
            >
              <span>Sync Account</span>
            </button>
          ) : (
            <span className="text-xs font-mono hidden lg:inline" style={{ color: "var(--text-2)" }}>
              {user?.name?.split(" ")[0]}
            </span>
          )}
        </div>
      </header>

      {/* Main Workspace: Left Rail + Routed Content */}
      <div className="flex-1 flex w-full">
        {/* 2. Desktop Left Rail */}
        <aside
          className="hidden md:flex flex-col items-center justify-between w-16 py-6 border-r shrink-0 z-30"
          style={{
            backgroundColor: "var(--ink-0)",
            borderColor: "var(--line)",
          }}
        >
          {/* Navigation Links */}
          <nav className="flex flex-col items-center gap-3 w-full">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="group relative flex items-center justify-center w-10 h-10 rounded-control transition-all"
                  style={{
                    backgroundColor: isActive ? "var(--ink-2)" : "transparent",
                    color: isActive ? "var(--signal)" : "var(--text-2)",
                    borderLeft: isActive ? "2px solid var(--signal)" : "2px solid transparent",
                  }}
                  title={item.label}
                >
                  <Icon size={20} weight={isActive ? "bold" : "regular"} />
                </Link>
              );
            })}
          </nav>

          {/* Bottom Settings Link */}
          <Link
            to="/settings"
            className="flex items-center justify-center w-10 h-10 rounded-control transition-colors"
            style={{
              color: location.pathname === "/settings" ? "var(--signal)" : "var(--text-3)",
            }}
            title="Telemetry & Diagnostics"
          >
            <GearGlyph size={20} />
          </Link>
        </aside>

        {/* 3. Main Center Stage */}
        <main className="flex-1 flex flex-col pb-16 md:pb-6 overflow-y-auto">
          <div className="w-full max-w-content mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* 4. Mobile Bottom Dock */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 h-14 z-40 flex items-center justify-around border-t backdrop-blur-md px-2"
        style={{
          backgroundColor: "var(--ink-0)",
          borderColor: "var(--line)",
        }}
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center w-12 h-12 rounded-control"
              style={{
                color: isActive ? "var(--signal)" : "var(--text-3)",
              }}
              title={item.label}
            >
              <Icon size={20} weight={isActive ? "bold" : "regular"} />
              <span className="text-[10px] font-mono mt-0.5 truncate max-w-[48px]">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* 5. Hardware Diagnostics & Model Downloader Modal */}
      {showHardwareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div
            className="w-full max-w-md rounded-card border p-6 space-y-4"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line-strong)",
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--line)" }}>
              <div className="flex items-center gap-2">
                <CpuGlyph size={20} weight="bold" className="text-[var(--signal)]" />
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                  Silicon Diagnostics
                </h3>
              </div>
              <button
                onClick={() => setShowHardwareModal(false)}
                className="text-xs font-mono px-2 py-1 rounded-control hover:bg-[var(--ink-2)]"
                style={{ color: "var(--text-3)" }}
              >
                ESC
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
              <div className="flex justify-between items-center p-2.5 rounded-control border" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}>
                <span>Gemini Nano Hardware Status:</span>
                <span className="font-mono uppercase font-semibold" style={{ color: isNanoReady ? "var(--signal)" : "var(--warn)" }}>
                  {deviceStatus}
                </span>
              </div>

              <p>
                Kavach AI prioritizes <strong>On-Device Gemini Nano</strong>. When enabled, your sensitive messages and credentials never leave your browser silicon.
              </p>

              {deviceStatus === "after-download" || deviceStatus === "downloadable" ? (
                <div className="pt-2">
                  <button
                    onClick={handleDownloadModel}
                    disabled={isDownloading}
                    className="w-full py-2.5 rounded-control font-mono font-medium text-xs border transition-colors flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: "var(--signal)",
                      borderColor: "var(--signal)",
                      color: "var(--ink-0)",
                    }}
                  >
                    <CpuGlyph size={16} weight="bold" />
                    <span>{isDownloading ? `Downloading (${downloadProgress}%)...` : "Download On-Device Model"}</span>
                  </button>
                </div>
              ) : isNanoReady ? (
                <div className="p-3 rounded-control border flex items-center gap-2" style={{ backgroundColor: "var(--signal-dim)", borderColor: "var(--signal-border)", color: "var(--signal)" }}>
                  <CheckGlyph size={16} weight="bold" />
                  <span>On-device silicon is fully loaded and operational. Offline scans active.</span>
                </div>
              ) : (
                <div className="p-3 rounded-control border space-y-1.5" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)", color: "var(--text-2)" }}>
                  <div className="flex items-center gap-1.5 text-[var(--text-1)] font-medium">
                    <InfoGlyph size={14} />
                    <span>Browser Requirement</span>
                  </div>
                  <p className="text-[11px]">
                    To unlock on-device mode, open Chrome 128+ and enable:
                    <code className="block my-1 font-mono text-[10px] text-[var(--signal)]">chrome://flags/#prompt-api-for-gemini-nano</code>
                    In the meantime, your requests use our deterministic cloud privacy shield with PII redaction.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowHardwareModal(false)}
                className="px-4 py-2 rounded-control text-xs font-mono border"
                style={{
                  backgroundColor: "var(--ink-2)",
                  borderColor: "var(--line-strong)",
                  color: "var(--text-1)",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
