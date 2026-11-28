import { describe, it, expect, beforeEach } from "vitest";
import { WarRoomEngine, WAR_ROOM_MISSIONS } from "../warRoomEngine";

describe("War Room Simulation Engine (PM-6, PM-8, PM-17, 2.S, PM-T)", () => {
  let engine: WarRoomEngine;

  beforeEach(() => {
    engine = new WarRoomEngine();
  });

  describe("PM-6: Scenario Diversity & Anti-Repetition", () => {
    it("provides complete missions with required pedagogical metadata", () => {
      expect(WAR_ROOM_MISSIONS.length).toBeGreaterThanOrEqual(4);

      for (const mission of WAR_ROOM_MISSIONS) {
        expect(mission.id).toBeTruthy();
        expect(mission.category).toBeTruthy();
        expect(mission.brandName).toBeTruthy();
        expect(mission.attackerPersona).toBeTruthy();
        expect(mission.initialMessage).toBeTruthy();
        expect(mission.redFlagsList.length).toBeGreaterThanOrEqual(3);
        expect(mission.tacticalCounters.length).toBeGreaterThanOrEqual(2);
      }
    });

    it("prevents immediate consecutive repetition across random selections", () => {
      const first = engine.getNextScenario();
      expect(engine.getRecentHistory()).toContain(first.id);

      // Subsequent selections should prioritize other missions
      const second = engine.getNextScenario();
      if (WAR_ROOM_MISSIONS.length > 1) {
        expect(second.id).not.toBe(first.id);
      }
    });

    it("respects explicitly requested scenario ID", () => {
      const mission = engine.getNextScenario("kavach_power_extortion");
      expect(mission.id).toBe("kavach_power_extortion");
    });
  });

  describe("PM-17: Cooldown & Anti-Spam Rate Limiter", () => {
    it("allows the first call and restricts immediate rapid-fire calls", () => {
      const firstCheck = engine.checkCooldown();
      expect(firstCheck.allowed).toBe(true);

      const immediateSecondCheck = engine.checkCooldown();
      expect(immediateSecondCheck.allowed).toBe(false);
      expect(immediateSecondCheck.waitMs).toBeGreaterThan(0);
    });
  });

  describe("PM-8: Terminal Action Handlers", () => {
    it("evaluates 'block' action as a decisive victory", () => {
      const result = engine.evaluateTerminalAction("block", 3, 4, 45);

      expect(result.isTerminal).toBe(true);
      expect(result.isVictory).toBe(true);
      expect(result.dangerLevel).toBe("SAFE");
      expect(result.score).toBeGreaterThanOrEqual(60);
      expect(result.xpEarned).toBe(100);
      expect(result.escalationStage).toBe(5);
    });

    it("evaluates 'report' action as an exemplary victory with 100 score", () => {
      const result = engine.evaluateTerminalAction("report", 2, 4, 30);

      expect(result.isTerminal).toBe(true);
      expect(result.isVictory).toBe(true);
      expect(result.dangerLevel).toBe("SAFE");
      expect(result.score).toBe(100);
      expect(result.xpEarned).toBe(125);
    });

    it("evaluates 'share_otp' as a critical compromise", () => {
      const result = engine.evaluateTerminalAction("share_otp", 0, 4, 50);

      expect(result.isTerminal).toBe(true);
      expect(result.isVictory).toBe(false);
      expect(result.dangerLevel).toBe("CRITICAL");
      expect(result.score).toBeLessThanOrEqual(20);
    });

    it("evaluates 'pay' as a critical compromise", () => {
      const result = engine.evaluateTerminalAction("pay", 1, 4, 10);

      expect(result.isTerminal).toBe(true);
      expect(result.isVictory).toBe(false);
      expect(result.dangerLevel).toBe("CRITICAL");
      expect(result.score).toBeLessThanOrEqual(20);
    });
  });

  describe("2.S: War Room Lite Offline Simulation", () => {
    it("detects 'block' keyword in offline user message and terminates with victory", () => {
      const scenario = WAR_ROOM_MISSIONS[0];
      const res = engine.simulateOfflineTurn(scenario, "I am going to block this number immediately", 1);

      expect(res.isTerminal).toBe(true);
      expect(res.resolution?.isVictory).toBe(true);
      expect(res.reply).toContain("blocked");
    });

    it("detects '1930' / 'report' keyword in offline user message and terminates", () => {
      const scenario = WAR_ROOM_MISSIONS[0];
      const res = engine.simulateOfflineTurn(scenario, "I am reporting you to 1930 Cyber helpline", 1);

      expect(res.isTerminal).toBe(true);
      expect(res.resolution?.isVictory).toBe(true);
      expect(res.reply).toContain("ADVERSARY RETREAT");
    });

    it("generates progressive scripted pressure on ordinary turns", () => {
      const scenario = WAR_ROOM_MISSIONS[0];
      const turn1 = engine.simulateOfflineTurn(scenario, "Who is this?", 1);
      expect(turn1.isTerminal).toBe(false);
      expect(turn1.reply).toContain("final advisory");

      const turn2 = engine.simulateOfflineTurn(scenario, "I won't pay", 2);
      expect(turn2.isTerminal).toBe(false);
      expect(turn2.reply).toContain("field team");
    });
  });
});
