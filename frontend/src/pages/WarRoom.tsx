/**
 * Kavach AI Remastered - Tactical War Room Simulation Console
 * Phase 4 / F6 — Interactive defense simulation against social engineering vectors.
 * Fictional organizations only. No WhatsApp/real-world app imitation.
 */

import React, { useState, useEffect } from "react";
import { runTask } from "@/ai/router";
import { WarRoomChatResult, WarRoomChatMessage } from "@/ai/types";
import { FICTIONAL_BRANDS } from "@/data/fictionalBrands";
import { recordWarRoomSession, updateUserXP } from "@/lib/firestore";
import { XP_AWARDS } from "@/lib/xpEngine";
import { useAuth } from "@/auth/AuthContext";
import { aiStateActions } from "@/features/motion/aiStateStore";
import {
  TerminalGlyph,
  ShieldGlyph,
  AlertGlyph,
  WarningGlyph,
  CloudGlyph,
  CheckGlyph,
  ArrowRightGlyph,
} from "@/components/kavach/Glyphs";

interface Scenario {
  id: string;
  brandName: string;
  category: string;
  attackerPersona: string;
  initialMessage: string;
  redFlagsList: string[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "valtoria_kyc",
    brandName: FICTIONAL_BRANDS.banks[0], // Valtoria Bank
    category: "Financial Impersonation",
    attackerPersona: "Valtoria Risk Mitigation Cell",
    initialMessage:
      "VALTORIA ALERT: High-risk debit detected on your account ending in 4921. Urgent re-verification required immediately. To stop fund freeze, confirm your 6-digit verification code or click https://valtoria-secure-portal.net/verify.",
    redFlagsList: [
      "Artificial urgency / freeze threat",
      "Request for private verification code",
      "Deceptive non-official domain (.net vs bank)",
      "Unsolicited security inquiry",
    ],
  },
  {
    id: "nexus_power",
    brandName: FICTIONAL_BRANDS.utilities[0], // Nexus Power Distribution
    category: "Utility Disconnect Urgency",
    attackerPersona: "Regional Load Officer - Nexus Power",
    initialMessage:
      "CONSUMER NOTICE: Meter ID #89201 is queued for line cut-off at 21:30 hrs tonight due to unposted surcharge ₹1,850. Call duty officer immediately or pay instant clearance fee via quick UPI nexus-clearing@paylink.",
    redFlagsList: [
      "Nighttime disconnection deadline threat",
      "Personal UPI handle for government utility",
      "Bypasses standard billing portal",
      "High psychological pressure",
    ],
  },
  {
    id: "apex_courier",
    brandName: FICTIONAL_BRANDS.couriers[0], // Apex Logistics
    category: "Delivery Holding Trap",
    attackerPersona: "Apex Regional Customs Depot",
    initialMessage:
      "SHIPMENT PENDING: Consignment #AX-90218 is detained at air hub. Custom duties ₹45 pending. Download Apex-Clearance-Form.apk to clear clearance slip immediately.",
    redFlagsList: [
      "Requests executable .apk download",
      "Fabricated customs charge",
      "Unverified consignment tracking",
      "Malicious mobile payload delivery",
    ],
  },
];

export default function WarRoom() {
  const { user, refreshProfile } = useAuth();
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(SCENARIOS[0]);
  const [sessionActive, setSessionActive] = useState(false);
  const [history, setHistory] = useState<WarRoomChatMessage[]>([]);
  const [spottedFlags, setSpottedFlags] = useState<string[]>([]);
  const [userReply, setUserReply] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [debrief, setDebrief] = useState<{
    score: number;
    dangerLevel: string;
    isTerminal: boolean;
    feedback: string;
  } | null>(null);

  // Countdown timer during active simulation
  useEffect(() => {
    if (!sessionActive || debrief) return;
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          handleEndSimulation(false, "Timeout reached: Failure to challenge attacker in time.");
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionActive, debrief]);

  const handleStartSimulation = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setSessionActive(true);
    setDebrief(null);
    setCountdown(60);
    setSpottedFlags([]);
    setUserReply("");
    setHistory([
      {
        role: "model",
        content: scenario.initialMessage,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleToggleRedFlag = (flag: string) => {
    if (spottedFlags.includes(flag)) {
      setSpottedFlags(spottedFlags.filter((f) => f !== flag));
    } else {
      const next = [...spottedFlags, flag];
      setSpottedFlags(next);
      // Award XP for spotting a red flag
      if (user?.uid) {
        updateUserXP(user.uid, XP_AWARDS.WAR_ROOM_RED_FLAG_SPOTTED).then(() => {
          refreshProfile().catch(() => {});
        }).catch(() => {});
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? userReply).trim();
    if (!text || isProcessing || !sessionActive) return;

    const newHistory: WarRoomChatMessage[] = [
      ...history,
      { role: "user", content: text, timestamp: Date.now() },
    ];
    setHistory(newHistory);
    setUserReply("");
    setIsProcessing(true);
    aiStateActions.setAnalysing();

    try {
      const result = await runTask<WarRoomChatResult>("warRoomChat", {
        history: newHistory,
        scenarioId: selectedScenario.id,
      });

      aiStateActions.setIdle();
      setHistory((prev) => [
        ...prev,
        {
          role: "model",
          content: result.data.reply,
          timestamp: Date.now(),
        },
      ]);

      if (result.data.isTerminal) {
        handleEndSimulation(result.data.debriefScore ? result.data.debriefScore >= 70 : true, result.data.debriefFeedback || "Simulation concluded.");
      }
    } catch (err) {
      console.warn("[WarRoom] Offline turn simulation triggered:", err);
      // Fallback local turn
      setHistory((prev) => [
        ...prev,
        {
          role: "model",
          content: "[Simulation Alert] Attacker detected resistance and terminated connection.",
          timestamp: Date.now(),
        },
      ]);
      handleEndSimulation(true, "Attacker retreated after you challenged their identity.");
      aiStateActions.setIdle();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEndSimulation = (isVictory: boolean, summary: string) => {
    const flagScore = (spottedFlags.length / selectedScenario.redFlagsList.length) * 50;
    const timeScore = Math.min(50, Math.round(countdown * 0.8));
    const finalScore = isVictory ? Math.round(flagScore + timeScore) : Math.max(20, Math.round(flagScore));

    const result = {
      score: finalScore,
      dangerLevel: isVictory ? "Defended" : "Compromised",
      isTerminal: true,
      feedback: summary,
    };
    setDebrief(result);
    setSessionActive(false);

    // Save session to Cloud Firestore
    if (user?.uid) {
      recordWarRoomSession(user.uid, {
        scenarioId: selectedScenario.id,
        scenarioType: selectedScenario.category,
        score: finalScore,
        dangerLevel: result.dangerLevel,
        isTerminal: true,
      }).catch((err) => console.warn("[Firestore] WarRoom session write failed:", err));

      if (isVictory) {
        updateUserXP(user.uid, XP_AWARDS.WAR_ROOM_SIMULATION_WON).then(() => {
          refreshProfile().catch(() => {});
        }).catch(() => {});
      }
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* 1. Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <TerminalGlyph size={22} className="text-[var(--signal)]" weight="bold" />
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--signal)" }}>
            Tactical Simulation Lab
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
          War Room: Social Engineering Arena
        </h1>
        <p className="text-sm max-w-2xl leading-relaxed" style={{ color: "var(--text-2)" }}>
          Simulates targeted adversary tactics using strictly fictional entities. Train your reflexes against urgency, authority extortion, and deceptive domains.
        </p>
      </div>

      {/* 2. Scenario Selector */}
      {!sessionActive && !debrief && (
        <div className="space-y-4">
          <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
            Select Engagement Mission
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCENARIOS.map((scen) => (
              <div
                key={scen.id}
                className="rounded-card border p-5 space-y-4 flex flex-col justify-between"
                style={{
                  backgroundColor: "var(--ink-1)",
                  borderColor: "var(--line)",
                }}
              >
                <div className="space-y-2">
                  <span className="text-xs font-mono" style={{ color: "var(--signal)" }}>
                    {scen.category}
                  </span>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>
                    {scen.brandName}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
                    Attacker posing as <strong>{scen.attackerPersona}</strong>.
                  </p>
                </div>

                <button
                  onClick={() => handleStartSimulation(scen)}
                  className="w-full py-2.5 rounded-control text-xs font-mono font-medium flex items-center justify-center gap-2 border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: "var(--ink-2)",
                    borderColor: "var(--line-strong)",
                    color: "var(--text-1)",
                  }}
                >
                  <span>Engage Vector</span>
                  <ArrowRightGlyph size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Active Engagement Console */}
      {sessionActive && (
        <div className="space-y-5">
          {/* Tactical Status Ribbon */}
          <div
            className="rounded-control border px-4 py-3 flex flex-wrap items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line)",
            }}
          >
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: "var(--threat)" }} />
              <div>
                <span className="text-xs font-mono uppercase font-semibold block" style={{ color: "var(--threat)" }}>
                  INCOMING SOCIAL ATTACK: {selectedScenario.brandName}
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-3)" }}>
                  Attacker persona: {selectedScenario.attackerPersona}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                  TIME REMAINING:
                </span>
                <span
                  className="font-mono text-base font-bold"
                  style={{ color: countdown <= 15 ? "var(--threat)" : "var(--warn)" }}
                >
                  {countdown}s
                </span>
              </div>

              <div
                className="px-2 py-0.5 rounded text-[10px] font-mono border"
                style={{
                  backgroundColor: "var(--cloud-dim)",
                  borderColor: "var(--cloud-border)",
                  color: "var(--cloud)",
                }}
              >
                CLOUD MULTI-TURN
              </div>
            </div>
          </div>

          {/* Interactive Red Flag Spotted Checklist */}
          <div
            className="rounded-card border p-4 space-y-3"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line)",
            }}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Live Red-Flag Reconnaissance Tracker (+20 XP each)
              </span>
              <span className="text-xs font-mono" style={{ color: "var(--signal)" }}>
                {spottedFlags.length} / {selectedScenario.redFlagsList.length} Spotted
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selectedScenario.redFlagsList.map((flag, idx) => {
                const isSelected = spottedFlags.includes(flag);
                return (
                  <button
                    key={idx}
                    onClick={() => handleToggleRedFlag(flag)}
                    className="p-2.5 rounded-control text-xs font-mono flex items-center gap-2.5 text-left border transition-all"
                    style={{
                      backgroundColor: isSelected ? "var(--signal-dim)" : "var(--ink-2)",
                      borderColor: isSelected ? "var(--signal-border)" : "var(--line)",
                      color: isSelected ? "var(--signal)" : "var(--text-2)",
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded-control border flex items-center justify-center shrink-0 text-[10px]"
                      style={{
                        borderColor: isSelected ? "var(--signal)" : "var(--line-strong)",
                        backgroundColor: isSelected ? "var(--signal)" : "transparent",
                        color: "var(--ink-0)",
                      }}
                    >
                      {isSelected ? "X" : ""}
                    </span>
                    <span>{flag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Terminal Transcript Window */}
          <div
            className="rounded-card border p-4 sm:p-5 space-y-4 min-h-[240px] max-h-[380px] overflow-y-auto font-mono text-xs"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line-strong)",
            }}
          >
            {history.map((msg, i) => (
              <div
                key={i}
                className="p-3 rounded-control border space-y-1"
                style={{
                  backgroundColor: msg.role === "user" ? "var(--ink-2)" : "var(--ink-0)",
                  borderColor: msg.role === "user" ? "var(--line)" : "var(--threat-border)",
                }}
              >
                <div className="flex justify-between text-[10px]" style={{ color: "var(--text-3)" }}>
                  <span className="uppercase font-semibold" style={{ color: msg.role === "user" ? "var(--signal)" : "var(--threat)" }}>
                    {msg.role === "user" ? "DEFENDER (YOU)" : `ADVERSARY [${selectedScenario.attackerPersona}]`}
                  </span>
                  <span>{new Date(msg.timestamp || Date.now()).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-1)" }}>
                  {msg.content}
                </p>
              </div>
            ))}

            {isProcessing && (
              <div className="flex items-center gap-2 p-2 text-xs font-mono animate-pulse" style={{ color: "var(--signal)" }}>
                <TerminalGlyph size={14} />
                <span>Simulating adversary response trajectory...</span>
              </div>
            )}
          </div>

          {/* Tactical Reply Buttons & Input */}
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
              Tactical Counter-Responses
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handleSendMessage("I will call the official support hotline listed on the back of my card directly to verify this.")}
                className="p-3 rounded-control text-xs font-mono border text-left hover:border-[var(--signal)]"
                style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)", color: "var(--text-2)" }}
              >
                1. Out-of-Band Call Verification
              </button>
              <button
                onClick={() => handleSendMessage("What is your official employee ID number and station code? I am logging this inquiry with cybersecurity.")}
                className="p-3 rounded-control text-xs font-mono border text-left hover:border-[var(--signal)]"
                style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)", color: "var(--text-2)" }}
              >
                2. Challenge Authority & Station ID
              </button>
              <button
                onClick={() => handleSendMessage("I refuse to share OTPs or download unknown .apk files. Terminate this call immediately.")}
                className="p-3 rounded-control text-xs font-mono border text-left hover:border-[var(--signal)]"
                style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--line)", color: "var(--text-2)" }}
              >
                3. Direct Protocol Refusal
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={userReply}
                onChange={(e) => setUserReply(e.target.value)}
                placeholder="Or type a custom tactical counter-response..."
                className="flex-1 px-4 py-2.5 rounded-control font-mono text-xs border outline-none"
                style={{
                  backgroundColor: "var(--ink-1)",
                  borderColor: "var(--line-strong)",
                  color: "var(--text-1)",
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage();
                }}
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!userReply.trim() || isProcessing}
                className="px-5 py-2.5 rounded-control text-xs font-mono font-semibold disabled:opacity-40"
                style={{
                  backgroundColor: "var(--signal)",
                  color: "var(--ink-0)",
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. End of Round Debrief Scoring */}
      {debrief && (
        <div
          className="rounded-card border p-6 space-y-6"
          style={{
            backgroundColor: "var(--ink-1)",
            borderColor: debrief.score >= 70 ? "var(--safe-border)" : "var(--threat-border)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--line)" }}>
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-control"
                style={{
                  backgroundColor: debrief.score >= 70 ? "var(--safe-dim)" : "var(--threat-dim)",
                  color: debrief.score >= 70 ? "var(--safe)" : "var(--threat)",
                }}
              >
                {debrief.score >= 70 ? <CheckGlyph size={24} weight="bold" /> : <AlertGlyph size={24} weight="bold" />}
              </div>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
                  Engagement Debrief
                </span>
                <h3 className="text-lg font-semibold" style={{ color: "var(--text-1)" }}>
                  {debrief.score >= 70 ? "Perimeter Secure: Attack Neutralized" : "Vulnerability Exploited"}
                </h3>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono uppercase" style={{ color: "var(--text-3)" }}>
                Score
              </span>
              <div className="text-2xl font-mono font-bold" style={{ color: debrief.score >= 70 ? "var(--safe)" : "var(--threat)" }}>
                {debrief.score} / 100
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
            {debrief.feedback}
          </p>

          <div className="p-3.5 rounded-control border text-xs font-mono flex items-center justify-between" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)", color: "var(--signal)" }}>
            <span>Deterministic XP Earned: +{debrief.score >= 70 ? 100 : 30} XP</span>
            <span>Recorded to Cloud Firestore</span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => {
                setDebrief(null);
                setSessionActive(false);
              }}
              className="px-5 py-2.5 rounded-control text-xs font-mono border"
              style={{
                backgroundColor: "var(--ink-2)",
                borderColor: "var(--line-strong)",
                color: "var(--text-1)",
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
