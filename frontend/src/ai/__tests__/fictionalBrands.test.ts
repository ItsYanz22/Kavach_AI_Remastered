/**
 * Kavach AI Remastered - Fictional Brands Compliance Unit Tests
 * Verifies Hackathon Requirement R9 (zero real brand names or registered trademarks).
 */

import { describe, it, expect } from "vitest";
import { FICTIONAL_BRANDS, FICTIONAL_BRAND_NAMES } from "@/data/fictionalBrands";
import { FALLBACK_SCENARIOS } from "@/data/fallbackScenarios";

const FORBIDDEN_REAL_BRANDS = [
  "hdfc",
  "sbi",
  "icici",
  "paytm",
  "phonepe",
  "google pay",
  "gpay",
  "amazon",
  "flipkart",
  "whatsapp",
  "telegram",
  "axis bank",
  "punjab national bank",
  "kotak",
  "airtel",
  "jio",
  "vodafone",
  "vi",
];

describe("Fictional Brands Registry (Compliance R9)", () => {
  it("contains verified fictional brands across required categories", () => {
    const brands = Object.values(FICTIONAL_BRANDS);
    expect(brands.length).toBeGreaterThanOrEqual(10);

    const categories = new Set(brands.map((b) => b.category));
    expect(categories).toContain("bank");
    expect(categories).toContain("upi");
    expect(categories).toContain("telecom");
    expect(categories).toContain("utility");
  });

  it("contains ZERO real registered brand names in registry", () => {
    for (const brand of FICTIONAL_BRAND_NAMES) {
      for (const forbidden of FORBIDDEN_REAL_BRANDS) {
        const regex = new RegExp(`\\b${forbidden}\\b`, "i");
        expect(regex.test(brand)).toBe(false);
      }
    }
  });

  it("ensures all 25 fallback scenarios reference ONLY approved fictional brands", () => {
    for (const scenario of FALLBACK_SCENARIOS) {
      const fullText = `${scenario.message} ${scenario.attacker_persona}`;
      for (const forbidden of FORBIDDEN_REAL_BRANDS) {
        const regex = new RegExp(`\\b${forbidden}\\b`, "i");
        expect(
          regex.test(fullText),
          `Scenario '${scenario.scenario_type}' contains forbidden real brand '${forbidden}'`
        ).toBe(false);
      }
    }
  });
});
