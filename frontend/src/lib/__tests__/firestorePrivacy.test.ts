import { describe, it, expect, vi } from "vitest";

// Forbidden keys defined in firestore.rules
const FORBIDDEN_KEYS = [
  "rawText",
  "text",
  "message",
  "image",
  "imageData",
  "screenshot",
  "raw_text",
];

/**
 * Simulates Firestore Rules logic for `users/{userId}/scans/{scanId}`
 */
function evaluateScanCreateRule(
  authUid: string | null,
  userId: string,
  data: Record<string, any>
): { allowed: boolean; reason?: string } {
  if (!authUid || authUid !== userId) {
    return { allowed: false, reason: "Permission denied: Not owner" };
  }

  const keys = Object.keys(data);
  const hasForbidden = keys.some((k) => FORBIDDEN_KEYS.includes(k));
  if (hasForbidden) {
    return {
      allowed: false,
      reason: "Permission denied: Raw user text or images are strictly forbidden in Firestore scans",
    };
  }

  if (!["safe", "suspicious", "scam"].includes(data.riskLevel)) {
    return { allowed: false, reason: "Validation failed: Invalid riskLevel" };
  }

  if (typeof data.latencyMs !== "number" || typeof data.characterCount !== "number") {
    return { allowed: false, reason: "Validation failed: Metrics must be numbers" };
  }

  return { allowed: true };
}

describe("Firestore Security Rules Privacy Verification", () => {
  const uid = "user_abc_123";

  it("permits valid metadata-only scan records", () => {
    const validPayload = {
      riskLevel: "scam",
      scamType: "Urgency / Financial Threat",
      inferenceSource: "ON_DEVICE",
      latencyMs: 142,
      characterCount: 88,
      createdAt: new Date(),
    };

    const result = evaluateScanCreateRule(uid, uid, validPayload);
    expect(result.allowed).toBe(true);
  });

  it("strictly REJECTS payloads containing rawText", () => {
    const toxicPayload = {
      riskLevel: "scam",
      scamType: "Phishing",
      inferenceSource: "CLOUD",
      latencyMs: 310,
      characterCount: 120,
      rawText: "Your bank account has been locked. Click http://bad.link",
    };

    const result = evaluateScanCreateRule(uid, uid, toxicPayload);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("strictly forbidden");
  });

  it("strictly REJECTS payloads containing message or image fields", () => {
    for (const forbiddenKey of FORBIDDEN_KEYS) {
      const payload: Record<string, any> = {
        riskLevel: "suspicious",
        scamType: "Impersonation",
        inferenceSource: "ON_DEVICE",
        latencyMs: 80,
        characterCount: 45,
        [forbiddenKey]: "sensitive payload data",
      };

      const result = evaluateScanCreateRule(uid, uid, payload);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("strictly forbidden");
    }
  });

  it("rejects unauthorized access from non-owner users", () => {
    const payload = {
      riskLevel: "safe",
      scamType: "None",
      inferenceSource: "LOCAL_HEURISTIC",
      latencyMs: 5,
      characterCount: 22,
    };

    const result = evaluateScanCreateRule("attacker_999", uid, payload);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("Not owner");
  });

  it("rejects invalid risk levels", () => {
    const invalidPayload = {
      riskLevel: "unknown_level",
      scamType: "Unknown",
      inferenceSource: "CLOUD",
      latencyMs: 100,
      characterCount: 10,
    };

    const result = evaluateScanCreateRule(uid, uid, invalidPayload);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("Invalid riskLevel");
  });
});
