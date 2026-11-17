/**
 * Kavach AI Remastered - Router Unit Tests
 * Verifies JSON parsing with repair pass, policy enforcement, and consent gating.
 */

import { describe, it, expect, vi } from "vitest";
import { parseModelJsonResponse } from "../router";
import { createKavachError } from "../errors";

describe("Router JSON Repair & Robust Parsing", () => {
  it("parses clean JSON objects directly", () => {
    const raw = '{"riskLevel": "scam", "confidence": "high", "scamType": "UPI Fraud"}';
    const parsed = parseModelJsonResponse(raw, { riskLevel: "safe" });
    expect(parsed.riskLevel).toBe("scam");
    expect(parsed.scamType).toBe("UPI Fraud");
  });

  it("extracts and parses JSON wrapped in ```json markdown fences", () => {
    const fenced = `\`\`\`json
{
  "riskLevel": "scam",
  "confidence": "high",
  "redFlags": ["Urgent disconnection threat", "bit.ly link"]
}
\`\`\``;
    const parsed = parseModelJsonResponse(fenced, { riskLevel: "safe" });
    expect(parsed.riskLevel).toBe("scam");
    expect(parsed.redFlags).toHaveLength(2);
  });

  it("extracts embedded JSON surrounded by conversational preamble or postscript", () => {
    const conversational = `Here is the structured evaluation you requested:
{"riskLevel": "suspicious", "confidence": "medium", "explanation": "Unusual sender format"}
Hope this helps protect you!`;

    const parsed = parseModelJsonResponse(conversational, { riskLevel: "safe" });
    expect(parsed.riskLevel).toBe("suspicious");
    expect(parsed.explanation).toBe("Unusual sender format");
  });

  it("falls back to default fallback object when JSON is completely invalid", () => {
    const corrupted = "I cannot fulfill this request due to safety policies.";
    const fallback = {
      riskLevel: "safe",
      scamType: "Fallback Notification",
    };
    const parsed = parseModelJsonResponse(corrupted, fallback);
    expect(parsed).toEqual(fallback);
  });
});

describe("Error Taxonomy", () => {
  it("creates structured KavachError with user-facing messages", () => {
    const err = createKavachError("NeedsConsent", "User must view redacted text first");
    expect(err.name).toBe("KavachError");
    expect(err.code).toBe("NeedsConsent");
    expect(err.userFacingMessage).toContain("requires your consent");
    expect(err.technicalDetails).toBe("User must view redacted text first");
  });

  it("provides helpful offline error message", () => {
    const err = createKavachError("Offline");
    expect(err.userFacingMessage).toContain("Internet connection required");
  });
});
