/**
 * Kavach AI Remastered - Router Routing & Redaction Gate Tests
 * Verifies Gate Check 3: A message containing a phone number and an OTP, forced to cloud,
 * arrives at the cloud call masked (verified via spy on generateContent).
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Hoisted mocks for firebase/ai
const { mockGenerateContent, mockGetGenerativeModel } = vi.hoisted(() => {
  const mockGenerateContent = vi.fn();
  const mockGetGenerativeModel = vi.fn();
  return { mockGenerateContent, mockGetGenerativeModel };
});

vi.mock("firebase/ai", async () => {
  const actual = await vi.importActual("firebase/ai");
  return {
    ...actual,
    getGenerativeModel: mockGetGenerativeModel,
  };
});

// Import router after mocking
import { runTask } from "../router";

describe("Router Routing & Redaction Enforcement (Gate Check 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () =>
          JSON.stringify({
            riskLevel: "scam",
            confidence: "high",
            scamType: "Electricity Bill Phishing",
            redFlags: ["Urgent threat of disconnection", "Fake verification link"],
            safeActions: ["Do not pay", "Verify with electricity board"],
            explanation: "High urgency extortion attempt targeting bill payment.",
            highlightSpans: ["disconnected at 9:30 PM"],
          }),
        inferenceSource: "IN_CLOUD",
      },
    });

    mockGetGenerativeModel.mockReturnValue({
      generateContent: mockGenerateContent,
    });
  });

  it("forces cloud routing when forceCloud: true is specified", async () => {
    const input = "Your account is temporarily locked. Visit link to unlock.";
    const result = await runTask("scamVerdictText", input, { forceCloud: true });

    expect(result.inferenceSource).toBe("IN_CLOUD");
    expect(mockGetGenerativeModel).toHaveBeenCalled();
  });

  it("GATE CHECK 3: A message containing a phone number and an OTP, forced to cloud, arrives at the cloud call MASKED", async () => {
    const sensitiveRawMessage =
      "Your electricity connection will be cut at 9:30 PM. Your cancellation OTP is 849201. Call supervisor at 9876543210.";

    const result = await runTask("scamVerdictText", sensitiveRawMessage, {
      forceCloud: true,
    });

    expect(result.redacted).toBe(true);
    expect(result.maskedItemsCount).toBeGreaterThanOrEqual(2);

    // Verify the exact prompt passed to the cloud model
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    const sentPrompt = mockGenerateContent.mock.calls[0][0];

    // Debug log matching gate criteria:
    console.log("\n[DEBUG LOG - OUTGOING CLOUD PROMPT]");
    console.log("-----------------------------------------");
    console.log(sentPrompt);
    console.log("-----------------------------------------\n");

    // PROOF: Raw sensitive data is completely absent from the cloud payload
    expect(sentPrompt).not.toContain("849201");
    expect(sentPrompt).not.toContain("9876543210");

    // PROOF: Redaction placeholders are present in the cloud payload
    expect(sentPrompt).toContain("[REDACTED_OTP]");
    expect(sentPrompt).toContain("[REDACTED_PHONE]");

    // Non-PII threat indicators are preserved for accurate AI assessment
    expect(sentPrompt).toContain("electricity connection will be cut");
  });

  it("executes urlCheck locally without invoking cloud models", async () => {
    const result = await runTask("urlCheck", "http://192.168.1.1/pay");

    expect(result.inferenceSource).toBe("LOCAL_HEURISTIC");
    expect(result.data.riskLevel).toBe("suspicious");
    expect(result.data.disclaimer).toContain("Kavach analyzes URL lexical structure only");
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it("routes Devanagari/Hindi input to cloud model for linguistic accuracy (Task 12)", async () => {
    const hindiInput = "चेतावनी: आपका बैंक खाता तुरंत निलंबित कर दिया गया है।";
    const result = await runTask("scamVerdictText", hindiInput);

    expect(result.inferenceSource).toBe("IN_CLOUD");
    expect(result.fellBackReason).toContain("Devanagari/Hindi script routed to cloud");
  });

  it("blocks deepAnalysis if user consent was not given", async () => {
    await expect(
      runTask("deepAnalysis", "Suspicious text", { consentGiven: false })
    ).rejects.toThrow("Cloud Deep Analysis requires your consent");
  });
});
