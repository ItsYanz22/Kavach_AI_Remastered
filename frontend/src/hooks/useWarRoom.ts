/**
 * Kavach AI Remastered - War Room Simulation Hook
 * PM-7 & PM-17 Port: Session state machine, cooldown anti-spam locks,
 * and Firebase AI Logic multi-turn simulation manager.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { runTask } from "@/ai/router";
import { WarRoomChatResult, WarRoomChatMessage } from "@/ai/types";
import {
  WarRoomScenario,
  TerminalAction,
  TerminalResolution,
  warRoomEngine,
  WAR_ROOM_MISSIONS,
} from "@/lib/warRoomEngine";
import { recordWarRoomSession, updateUserXP } from "@/lib/firestore";
import { XP_AWARDS } from "@/lib/xpEngine";
import { useAuth } from "@/auth/AuthContext";
import { aiStateActions } from "@/features/motion/aiStateStore";

export type SimulationStatus = "idle" | "active" | "analyzing" | "debrief";

export interface UseWarRoomReturn {
  status: SimulationStatus;
  selectedScenario: WarRoomScenario;
  scenarios: WarRoomScenario[];
  history: WarRoomChatMessage[];
  spottedFlags: string[];
  countdown: number;
  debrief: TerminalResolution | null;
  cooldownRemainingMs: number;
  startSimulation: (scenarioId?: string) => void;
  sendMessage: (text: string) => Promise<void>;
  toggleRedFlag: (flag: string) => void;
  triggerTerminalAction: (action: TerminalAction) => Promise<void>;
  resetSimulation: () => void;
}

export function useWarRoom(): UseWarRoomReturn {
  const { user, refreshProfile } = useAuth();
  const [status, setStatus] = useState<SimulationStatus>("idle");
  const [selectedScenario, setSelectedScenario] = useState<WarRoomScenario>(WAR_ROOM_MISSIONS[0]);
  const [history, setHistory] = useState<WarRoomChatMessage[]>([]);
  const [spottedFlags, setSpottedFlags] = useState<string[]>([]);
  const [countdown, setCountdown] = useState(60);
  const [debrief, setDebrief] = useState<TerminalResolution | null>(null);
  const [cooldownRemainingMs, setCooldownRemainingMs] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const turnCountRef = useRef(0);

  // Countdown timer effect
  useEffect(() => {
    if (status === "active" && countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, countdown]);

  const handleTimeout = useCallback(() => {
    const res = warRoomEngine.evaluateTerminalAction(
      "pay", // Timeout is treated as failure under pressure
      spottedFlags.length,
      selectedScenario.redFlagsList.length,
      0
    );
    res.resolutionMessage = "SIMULATION EXPIRED: Time ran out while under adversarial pressure.";
    res.feedback = "Hesitation under pressure allows scammers to control the tempo. Always act decisively: block and verify.";
    concludeSession(res);
  }, [spottedFlags, selectedScenario]);

  const concludeSession = useCallback(
    async (resolution: TerminalResolution) => {
      setStatus("debrief");
      setDebrief(resolution);
      aiStateActions.setVerdict();

      if (user) {
        try {
          await recordWarRoomSession(user.uid, {
            scenarioId: selectedScenario.id,
            scenarioType: selectedScenario.category,
            score: resolution.score,
            dangerLevel: resolution.dangerLevel,
            isTerminal: resolution.isTerminal,
          });

          if (resolution.xpEarned > 0) {
            await updateUserXP(user.uid, resolution.xpEarned);
            await refreshProfile();
          }
        } catch (err) {
          console.warn("[WarRoom] Session persistence error:", err);
        }
      }
    },
    [user, selectedScenario, refreshProfile]
  );

  const startSimulation = useCallback((scenarioId?: string) => {
    const scenario = warRoomEngine.getNextScenario(scenarioId);
    setSelectedScenario(scenario);
    setStatus("active");
    setDebrief(null);
    setCountdown(60);
    setSpottedFlags([]);
    turnCountRef.current = 0;

    setHistory([
      {
        role: "model",
        content: scenario.initialMessage,
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const toggleRedFlag = useCallback(
    (flag: string) => {
      setSpottedFlags((prev) => {
        if (prev.includes(flag)) return prev;
        const next = [...prev, flag];
        if (user) {
          updateUserXP(user.uid, XP_AWARDS.WAR_ROOM_RED_FLAG_SPOTTED)
            .then(() => refreshProfile())
            .catch(() => {});
        }
        return next;
      });
    },
    [user, refreshProfile]
  );

  const triggerTerminalAction = useCallback(
    async (action: TerminalAction) => {
      const resolution = warRoomEngine.evaluateTerminalAction(
        action,
        spottedFlags.length,
        selectedScenario.redFlagsList.length,
        countdown
      );

      // Append terminal user message to history
      const actionLabels: Record<TerminalAction, string> = {
        block: "[ACTION] Blocked sender and closed communication line.",
        report: "[ACTION] Reported to 1930 Cyber Helpline and filed incident report.",
        share_otp: "[ACTION] Shared OTP with caller.",
        pay: "[ACTION] Approved requested payment transfer.",
      };

      setHistory((prev) => [
        ...prev,
        {
          role: "user",
          content: actionLabels[action],
          timestamp: Date.now(),
        },
      ]);

      await concludeSession(resolution);
    },
    [spottedFlags, selectedScenario, countdown, concludeSession]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || status !== "active") return;

      // Rate limit / Cooldown check (PM-17)
      const cooldown = warRoomEngine.checkCooldown();
      if (!cooldown.allowed) {
        setCooldownRemainingMs(cooldown.waitMs);
        setTimeout(() => setCooldownRemainingMs(0), cooldown.waitMs);
        return;
      }

      turnCountRef.current += 1;
      const userMessage: WarRoomChatMessage = {
        role: "user",
        content: text.trim(),
        timestamp: Date.now(),
      };

      const updatedHistory = [...history, userMessage];
      setHistory(updatedHistory);
      setStatus("analyzing");
      aiStateActions.setAnalysing();

      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

      if (isOffline) {
        // War Room Lite - Offline Simulation (2.S)
        const offlineResult = warRoomEngine.simulateOfflineTurn(
          selectedScenario,
          text,
          turnCountRef.current
        );

        setHistory((prev) => [
          ...prev,
          {
            role: "model",
            content: offlineResult.reply,
            timestamp: Date.now(),
          },
        ]);

        if (offlineResult.isTerminal && offlineResult.resolution) {
          await concludeSession(offlineResult.resolution);
        } else {
          setStatus("active");
          aiStateActions.setIdle();
        }
        return;
      }

      // Online Multi-Turn Simulation via AI Logic Router
      try {
        const result = await runTask<WarRoomChatResult>("warRoomChat", {
          history: updatedHistory,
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
          const res = warRoomEngine.evaluateTerminalAction(
            result.data.isVictory ? "block" : "pay",
            spottedFlags.length,
            selectedScenario.redFlagsList.length,
            countdown
          );
          res.isVictory = result.data.isVictory;
          res.feedback = result.data.debriefFeedback || res.feedback;
          await concludeSession(res);
        } else {
          setStatus("active");
        }
      } catch (err) {
        console.warn("[WarRoom] AI call failed, falling back to offline scripted reply:", err);
        const fallback = warRoomEngine.simulateOfflineTurn(
          selectedScenario,
          text,
          turnCountRef.current
        );
        aiStateActions.setIdle();
        setHistory((prev) => [
          ...prev,
          {
            role: "model",
            content: fallback.reply,
            timestamp: Date.now(),
          },
        ]);

        if (fallback.isTerminal && fallback.resolution) {
          await concludeSession(fallback.resolution);
        } else {
          setStatus("active");
        }
      }
    },
    [history, status, selectedScenario, spottedFlags, countdown, concludeSession]
  );

  const resetSimulation = useCallback(() => {
    setStatus("idle");
    setDebrief(null);
    setHistory([]);
    setSpottedFlags([]);
    setCountdown(60);
    aiStateActions.setIdle();
  }, []);

  return {
    status,
    selectedScenario,
    scenarios: WAR_ROOM_MISSIONS,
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
  };
}
