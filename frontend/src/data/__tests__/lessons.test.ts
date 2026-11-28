import { describe, it, expect } from "vitest";
import { LESSON_MODULES } from "../lessons";

describe("Security Lessons Curriculum (PM-14)", () => {
  it("contains all 5 required core security categories", () => {
    expect(LESSON_MODULES.length).toBeGreaterThanOrEqual(5);

    const categories = LESSON_MODULES.map((m) => m.category);
    expect(categories).toContain("Financial Security");
    expect(categories).toContain("Infrastructure Threats");
    expect(categories).toContain("Extortion Tactics");
    expect(categories).toContain("Employment & Financial Fraud");
    expect(categories).toContain("Consumer Rewards Fraud");
  });

  it("ensures each module has complete pedagogical metadata and tactics", () => {
    for (const mod of LESSON_MODULES) {
      expect(mod.id).toBeTruthy();
      expect(mod.title).toBeTruthy();
      expect(mod.summary).toBeTruthy();
      expect(mod.xpReward).toBeGreaterThan(0);
      expect(mod.keyTactics.length).toBeGreaterThanOrEqual(3);
      expect(mod.recommendedDefense).toBeTruthy();
      expect(mod.detailedContent).toBeTruthy();
    }
  });

  it("ensures each module contains valid offline fallback quiz questions", () => {
    for (const mod of LESSON_MODULES) {
      expect(mod.offlineQuestions.length).toBeGreaterThanOrEqual(1);

      for (const q of mod.offlineQuestions) {
        expect(q.id).toBeTruthy();
        expect(q.question).toBeTruthy();
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation).toBeTruthy();
      }
    }
  });
});
