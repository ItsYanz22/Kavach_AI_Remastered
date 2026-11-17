/**
 * Kavach AI Remastered - Token Budget Guard Unit Tests
 * Verifies character-based conservative token estimation heuristics.
 */

import { describe, it, expect } from "vitest";
import { estimateTokens, isWithinDeviceBudget, DEFAULT_DEVICE_TOKEN_THRESHOLD } from "../budget";

describe("Token Budget Guard", () => {
  it("estimates 0 tokens for empty or whitespace text", () => {
    expect(estimateTokens("").estimatedTokens).toBe(0);
    expect(estimateTokens("   ").estimatedTokens).toBe(0);
    expect(isWithinDeviceBudget("")).toBe(true);
  });

  it("calculates conservative Latin/English token estimates (~3.5 chars/token)", () => {
    const text = "Your electricity connection with ElectroVardhan will be disconnected at 9:30 PM tonight.";
    const result = estimateTokens(text);
    expect(result.hasDevanagari).toBe(false);
    expect(result.estimatedTokens).toBe(Math.ceil(text.length / 3.5));
    expect(result.isWithinBudget).toBe(true);
  });

  it("accounts for higher token density in Devanagari text", () => {
    const hindiText = "नमस्ते, आपका बैंक खाता तुरंत निलंबित कर दिया गया है।";
    const result = estimateTokens(hindiText);
    expect(result.hasDevanagari).toBe(true);
    expect(result.estimatedTokens).toBeGreaterThan(Math.ceil(hindiText.length / 3.5));
  });

  it("identifies texts exceeding the 1500-token threshold", () => {
    // 1500 tokens * 3.5 = 5250 chars. Create 7000 chars text:
    const baseSentence = "Alert: High priority account verification required for transaction security. ";
    const longText = baseSentence.repeat(90); // ~6930 chars -> ~1980 tokens
    const result = estimateTokens(longText);

    expect(result.estimatedTokens).toBeGreaterThan(DEFAULT_DEVICE_TOKEN_THRESHOLD);
    expect(result.isWithinBudget).toBe(false);
    expect(isWithinDeviceBudget(longText)).toBe(false);
  });

  it("permits custom threshold configuration for Remote Config integration", () => {
    const text = "Short alert message of 100 characters for testing configurable threshold.";
    expect(isWithinDeviceBudget(text, 10)).toBe(false);
    expect(isWithinDeviceBudget(text, 500)).toBe(true);
  });
});
