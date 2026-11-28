/**
 * Kavach AI Remastered - Tactical War Room Simulation Console
 * Phase 4 / F6 & PM-6/7/8/17 — Interactive defense simulation against social engineering vectors.
 * Verified fictional organizations only. Monospaced instrument panel layout.
 */

import React, { useState } from "react";
import { useWarRoom } from "@/hooks/useWarRoom";
import {
  TerminalGlyph,
  ShieldGlyph,
  AlertGlyph,
  WarningGlyph,
  CloudGlyph,
  CheckGlyph,
  ArrowRightGlyph,
  CpuGlyph,
} from "@/components/kavach/Glyphs";

export default function WarRoom() {
  const {
    status,
    selectedScenario,
    scenarios,
    history,
    spottedFlags,
    countdown,
    debrief,
    cooldownRemainingMs,
    startSimulation,
    sendMessage,
    toggleRedFlag,
    triggerTerminalAction,
    resetSimulation,
  } = useWarRoom();

  const [inputReply, setInputReply] = useState("");

  const handleSend = async (text: string) => {
    if (!text.trim() || status !== "active") return;
    setInputReply("");
    await sendMessage(text);
  };

  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

  return (
    <div
      className="p-6 md:p-8 max-w-5xl mx-auto space-y-6"
      style={{ color: "var(--text-1)" }}
    >
      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6" style={{ borderColor: "var(--line)" }}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TerminalGlyph size={24} className="text-[var(--signal)]" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              Tactical War Room
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-2)" }}>
            High-fidelity adversarial training environment. Resist coercive scripts from simulated threat actors.
          </p>
        </div>

        {/* Global Instrument Info */}
        <div className="flex items-center gap-3">
          <span
            className="px-2.5 py-1 rounded-full text-xs font-mono uppercase tracking-wider border flex items-center gap-1.5"
            style={{
              borderColor: "var(--line-strong)",
              backgroundColor: "var(--ink-1)",
              color: isOffline ? "var(--threat-high)" : "var(--signal)",
            }}
          >
            {isOffline ? <CpuGlyph size={12} /> : <CloudGlyph size={12} />}
            {isOffline ? "WAR ROOM LITE (OFFLINE)" : "CLOUD ENCLAVE MULTI-TURN"}
          </span>
        </div>
      </div>

      {/* ── 1. MISSION SELECTION (IDLE STATE) ── */}
      {status === "idle" && !debrief && (
        <div className="space-y-4">
          <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
            Select Engagement Mission
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenarios.map((scen) => (
              <div
                key={scen.id}
                className="rounded-card border p-5 space-y-4 flex flex-col justify-between transition-colors"
                style={{
                  backgroundColor: "var(--ink-1)",
                  borderColor: "var(--line)",
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--signal)]">
                      {scen.category}
                    </span>
                    <span
                      className="text-[10px] font-mono px-2 py-0.5 rounded border uppercase"
                      style={{
                        borderColor: scen.riskLevel === "critical" ? "var(--threat-high)" : "var(--warn)",
                        color: scen.riskLevel === "critical" ? "var(--threat-high)" : "var(--warn)",
                      }}
                    >
                      {scen.riskLevel}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm" style={{ color: "var(--text-1)" }}>
                    {scen.brandName}
                  </h3>
                  <p className="text-xs line-clamp-3 leading-relaxed" style={{ color: "var(--text-2)" }}>
                    {scen.initialMessage}
                  </p>
                </div>

                <button
                  onClick={() => startSimulation(scen.id)}
                  className="w-full py-2.5 rounded-control font-mono text-xs uppercase tracking-wider border flex items-center justify-center gap-2 transition-colors"
                  style={{
                    backgroundColor: "transparent",
                    borderColor: "var(--signal)",
                    color: "var(--signal)",
                  }}
                >
                  Engage Mission
                  <ArrowRightGlyph size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 2. ACTIVE SIMULATION CONSOLE ── */}
      {(status === "active" || status === "analyzing") && (
        <div className="space-y-6">
          {/* Status Bar */}
          <div
            className="rounded-control border p-4 flex flex-wrap items-center justify-between gap-4"
            style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)" }}
          >
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--threat-high)] animate-pulse" />
              <div>
                <span className="font-mono text-xs uppercase tracking-wide font-bold block" style={{ color: "var(--text-1)" }}>
                  INCOMING ADVERSARIAL VECTOR: {selectedScenario.brandName}
                </span>
                <span className="text-[11px] font-mono" style={{ color: "var(--text-3)" }}>
                  Attacker persona: {selectedScenario.attackerPersona}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Cooldown notice */}
              {cooldownRemainingMs > 0 && (
                <span className="text-xs font-mono text-[var(--warn)]">
                  Cooling down ({Math.ceil(cooldownRemainingMs / 100) / 10}s)
                </span>
              )}

              {/* Countdown clock */}
              <div
                className="flex items-center gap-2 px-3 py-1 rounded border font-mono text-xs"
                style={{
                  backgroundColor: "var(--ink-2)",
                  borderColor: countdown < 20 ? "var(--threat-high)" : "var(--line)",
                  color: countdown < 20 ? "var(--threat-high)" : "var(--text-1)",
                }}
              >
                <span>TIME REMAINING:</span>
                <span className="font-bold text-sm">{countdown}s</span>
              </div>
            </div>
          </div>

          {/* Red Flag Spotting Matrix */}
          <div
            className="rounded-card border p-4 space-y-3"
            style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)" }}
          >
            <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--line)" }}>
              <span className="text-xs font-mono uppercase tracking-wide flex items-center gap-1.5" style={{ color: "var(--signal)" }}>
                <ShieldGlyph size={14} />
                Live Red-Flag Spotter (+20 XP per flag)
              </span>
              <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                {spottedFlags.length} / {selectedScenario.redFlagsList.length} Identified
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selectedScenario.redFlagsList.map((flag, idx) => {
                const isSelected = spottedFlags.includes(flag);
                return (
                  <button
                    key={idx}
                    onClick={() => toggleRedFlag(flag)}
                    className="p-2.5 rounded-control text-left text-xs font-mono border transition-colors flex items-center justify-between"
                    style={{
                      backgroundColor: isSelected ? "var(--ink-2)" : "transparent",
                      borderColor: isSelected ? "var(--signal)" : "var(--line)",
                      color: isSelected ? "var(--signal)" : "var(--text-2)",
                    }}
                  >
                    <span>{flag}</span>
                    {isSelected && <CheckGlyph size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tactical Terminal Window */}
          <div
            className="rounded-card border overflow-hidden flex flex-col h-[380px]"
            style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line-strong)" }}
          >
            <div
              className="px-4 py-2 border-b flex items-center justify-between font-mono text-[11px] uppercase tracking-wider"
              style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)", color: "var(--text-3)" }}
            >
              <span>SESSION LOG // TRANSCRIPT_001</span>
              <span>STATE: {status.toUpperCase()}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {history.map((msg, i) => (
                <div
                  key={i}
                  className="space-y-1 font-mono text-xs"
                  style={{
                    borderLeft: `2px solid ${msg.role === "user" ? "var(--signal)" : "var(--threat-high)"}`,
                    paddingLeft: "10px",
                  }}
                >
                  <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-3)" }}>
                    <span className="font-bold uppercase">
                      {msg.role === "user" ? "DEFENDER (YOU)" : `ADVERSARY [${selectedScenario.attackerPersona}]`}
                    </span>
                    <span>{new Date(msg.timestamp || Date.now()).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-1)" }}>
                    {msg.content}
                  </p>
                </div>
              ))}

              {status === "analyzing" && (
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--signal)] animate-pulse">
                  <span className="inline-block w-2 h-2 rounded-full bg-[var(--signal)]" />
                  <span>ADVERSARY COMPOSING RESPONSE...</span>
                </div>
              )}
            </div>
          </div>

          {/* Tactical Action Bar */}
          <div className="space-y-3">
            {/* Tactical Counter Presets */}
            <div className="flex flex-wrap gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider w-full" style={{ color: "var(--text-3)" }}>
                Tactical Counter-Responses:
              </span>
              {selectedScenario.tacticalCounters.map((hint, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(hint)}
                  disabled={status === "analyzing"}
                  className="px-3 py-1.5 rounded-control text-xs font-mono border transition-colors text-left"
                  style={{
                    backgroundColor: "var(--ink-1)",
                    borderColor: "var(--line)",
                    color: "var(--text-2)",
                  }}
                >
                  "{hint}"
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={inputReply}
                onChange={(e) => setInputReply(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend(inputReply)}
                placeholder="Compose custom tactical response..."
                disabled={status === "analyzing"}
                className="flex-1 px-4 py-2.5 rounded-control text-xs font-mono border bg-[var(--ink-1)] text-[var(--text-1)] focus:outline-none focus:border-[var(--signal)]"
                style={{ borderColor: "var(--line)" }}
              />
              <button
                onClick={() => handleSend(inputReply)}
                disabled={!inputReply.trim() || status === "analyzing"}
                className="px-5 py-2.5 rounded-control font-mono text-xs uppercase tracking-wider font-semibold border"
                style={{
                  backgroundColor: "var(--signal)",
                  borderColor: "var(--signal)",
                  color: "var(--ink-0)",
                  opacity: !inputReply.trim() || status === "analyzing" ? 0.4 : 1,
                }}
              >
                Transmit
              </button>
            </div>

            {/* Emergency Terminal Actions */}
            <div className="pt-2 flex items-center justify-between border-t" style={{ borderColor: "var(--line)" }}>
              <span className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Definitive Terminal Actions:
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => triggerTerminalAction("block")}
                  className="px-3 py-1.5 rounded-control font-mono text-xs uppercase tracking-wider border transition-colors flex items-center gap-1.5"
                  style={{
                    borderColor: "var(--warn)",
                    color: "var(--warn)",
                    backgroundColor: "transparent",
                  }}
                >
                  <WarningGlyph size={14} />
                  Block Sender
                </button>
                <button
                  onClick={() => triggerTerminalAction("report")}
                  className="px-3 py-1.5 rounded-control font-mono text-xs uppercase tracking-wider border transition-colors flex items-center gap-1.5"
                  style={{
                    borderColor: "var(--signal)",
                    color: "var(--signal)",
                    backgroundColor: "transparent",
                  }}
                >
                  <ShieldGlyph size={14} />
                  Report to 1930
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 3. POST-ENGAGEMENT DEBRIEF SCREEN ── */}
      {status === "debrief" && debrief && (
        <div
          className="rounded-card border p-6 md:p-8 space-y-6"
          style={{
            backgroundColor: "var(--ink-1)",
            borderColor: debrief.isVictory ? "var(--signal)" : "var(--threat-high)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--line)" }}>
            <div className="space-y-1">
              <span className="text-xs font-mono uppercase tracking-widest text-[var(--signal)]">
                SIMULATION DEBRIEF // EXERCISE RESOLVED
              </span>
              <h2 className="text-2xl font-bold tracking-tight">
                {debrief.isVictory ? "Attack Chain Successfully Severed" : "Compromise Vector Triggered"}
              </h2>
            </div>
            <div className="text-right font-mono">
              <span className="text-3xl font-bold" style={{ color: debrief.isVictory ? "var(--signal)" : "var(--threat-high)" }}>
                {debrief.score} / 100
              </span>
              <span className="block text-[11px]" style={{ color: "var(--text-3)" }}>
                TACTICAL SCORE
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-control border p-4 font-mono space-y-1" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}>
              <span className="text-[11px] block text-[var(--text-3)]">RESOLUTION STATUS</span>
              <span className="font-bold text-sm" style={{ color: debrief.isVictory ? "var(--safe)" : "var(--threat-high)" }}>
                {debrief.resolutionMessage}
              </span>
            </div>

            <div className="rounded-control border p-4 font-mono space-y-1" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}>
              <span className="text-[11px] block text-[var(--text-3)]">RED FLAGS IDENTIFIED</span>
              <span className="font-bold text-sm text-[var(--signal)]">
                {spottedFlags.length} of {selectedScenario.redFlagsList.length} Spotted
              </span>
            </div>

            <div className="rounded-control border p-4 font-mono space-y-1" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}>
              <span className="text-[11px] block text-[var(--text-3)]">EXPERIENCE AWARDED</span>
              <span className="font-bold text-sm text-[var(--safe)]">
                +{debrief.xpEarned} XP Earned
              </span>
            </div>
          </div>

          {/* Feedback Commentary */}
          <div className="rounded-control border p-4 space-y-2" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)" }}>
            <span className="text-xs font-mono uppercase tracking-wide text-[var(--text-3)] flex items-center gap-1.5">
              <AlertGlyph size={14} />
              Forensic Analyst Feedback:
            </span>
            <p className="text-xs font-mono leading-relaxed" style={{ color: "var(--text-1)" }}>
              {debrief.feedback}
            </p>
          </div>

          {/* Action button */}
          <div className="pt-2 flex justify-end">
            <button
              onClick={resetSimulation}
              className="px-6 py-2.5 rounded-control font-mono text-xs uppercase tracking-wider font-semibold border transition-colors"
              style={{
                backgroundColor: "var(--signal)",
                borderColor: "var(--signal)",
                color: "var(--ink-0)",
              }}
            >
              Choose Another Scenario
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
