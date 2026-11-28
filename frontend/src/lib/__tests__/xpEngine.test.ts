import { describe, it, expect } from "vitest";
import {
  calculateUserRank,
  calculateSecurityScore,
  XP_AWARDS,
  LEVEL_TIERS,
} from "../xpEngine";
import { checkUnlockedAchievements, ACHIEVEMENTS_REGISTRY } from "../achievements";

describe("XP Engine & Gamification (Deterministic Logic)", () => {
  it("calculates level 1 (Recruit) for initial or low XP", () => {
    const rank0 = calculateUserRank(0);
    expect(rank0.levelNumber).toBe(1);
    expect(rank0.rankTitle).toBe("Recruit");
    expect(rank0.progressPercentage).toBe(0);

    const rank100 = calculateUserRank(100);
    expect(rank100.levelNumber).toBe(1);
    expect(rank100.rankTitle).toBe("Recruit");
    expect(rank100.currentLevelXp).toBe(100);
    expect(rank100.nextLevelXpThreshold).toBe(250);
    expect(rank100.progressPercentage).toBe(40); // 100/250 = 40%
  });

  it("calculates level 2 (Sentinel) at 250 XP", () => {
    const rank = calculateUserRank(250);
    expect(rank.levelNumber).toBe(2);
    expect(rank.rankTitle).toBe("Sentinel");
    expect(rank.currentLevelXp).toBe(0);
    expect(rank.nextLevelXpThreshold).toBe(350); // 600 - 250
    expect(rank.progressPercentage).toBe(0);
  });

  it("calculates level 3 (Guardian) at 600 XP", () => {
    const rank = calculateUserRank(900);
    expect(rank.levelNumber).toBe(3);
    expect(rank.rankTitle).toBe("Guardian");
    expect(rank.currentLevelXp).toBe(300); // 900 - 600
    expect(rank.nextLevelXpThreshold).toBe(600); // 1200 - 600
    expect(rank.progressPercentage).toBe(50);
  });

  it("calculates level 4 (Vanguard) at 1200 XP", () => {
    const rank = calculateUserRank(1600);
    expect(rank.levelNumber).toBe(4);
    expect(rank.rankTitle).toBe("Vanguard");
    expect(rank.currentLevelXp).toBe(400); // 1600 - 1200
    expect(rank.nextLevelXpThreshold).toBe(800); // 2000 - 1200
    expect(rank.progressPercentage).toBe(50);
  });

  it("calculates max tier (Kavach Master) at >= 2000 XP with 100% progress", () => {
    const rank = calculateUserRank(2500);
    expect(rank.levelNumber).toBe(5);
    expect(rank.rankTitle).toBe("Kavach Master");
    expect(rank.progressPercentage).toBe(100);
  });

  it("handles negative XP gracefully without throwing", () => {
    const rank = calculateUserRank(-50);
    expect(rank.levelNumber).toBe(1);
    expect(rank.totalXp).toBe(0);
    expect(rank.progressPercentage).toBe(0);
  });

  describe("Security Score Formula", () => {
    it("starts at baseline 70 with zero activity", () => {
      const score = calculateSecurityScore({
        lessonsCompleted: 0,
        scamsIdentified: 0,
        simulationsCompleted: 0,
        simulationsCompromised: 0,
      });
      expect(score).toBe(70);
    });

    it("increases with lessons, scams identified, and successful simulations", () => {
      const score = calculateSecurityScore({
        lessonsCompleted: 2, // +10
        scamsIdentified: 5, // +10
        simulationsCompleted: 2, // +6
        simulationsCompromised: 0,
      });
      // 70 + 10 + 10 + 6 = 96
      expect(score).toBe(96);
    });

    it("caps at 100 maximum", () => {
      const score = calculateSecurityScore({
        lessonsCompleted: 10,
        scamsIdentified: 20,
        simulationsCompleted: 10,
        simulationsCompromised: 0,
      });
      expect(score).toBe(100);
    });

    it("penalizes compromised simulations and clamps at minimum 20", () => {
      const score = calculateSecurityScore({
        lessonsCompleted: 0,
        scamsIdentified: 0,
        simulationsCompleted: 0,
        simulationsCompromised: 10, // -100
      });
      expect(score).toBe(20);
    });
  });

  describe("Achievement Unlock Verification", () => {
    it("unlocks zero badges for fresh user", () => {
      const badges = checkUnlockedAchievements({
        totalScans: 0,
        onDeviceScans: 0,
        scamsDetected: 0,
        simulationsWon: 0,
        lessonsFinished: 0,
        redactedScans: 0,
      });
      expect(badges.length).toBe(0);
    });

    it("unlocks respective achievements as milestones are reached", () => {
      const badges = checkUnlockedAchievements({
        totalScans: 1,
        onDeviceScans: 1,
        scamsDetected: 3,
        simulationsWon: 1,
        lessonsFinished: 3,
        redactedScans: 1,
      });
      expect(badges.length).toBe(6);
      expect(badges.map((b) => b.id)).toEqual([
        "first_scan",
        "on_device_pioneer",
        "iron_armor",
        "phishing_buster",
        "privacy_champion",
        "golden_scholar",
      ]);
      // Verify no raw emojis used in glyphs
      for (const badge of badges) {
        expect(badge.glyph).not.toMatch(/[\u{1F300}-\u{1F6FF}]/u);
      }
    });
  });
});
