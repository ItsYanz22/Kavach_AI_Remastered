/**
 * Kavach AI Remastered - Privacy Shield Unit Tests
 * Verifies deterministic PII redaction patterns for Indian & International financial safety.
 */

import { describe, it, expect } from "vitest";
import { redactText } from "../privacy";

describe("Privacy Shield (Deterministic Redaction)", () => {
  it("redacts Indian 10-digit and +91 formatted phone numbers", () => {
    const input1 = "Call our verification officer at 9876543210 immediately.";
    const result1 = redactText(input1);
    expect(result1.redactedText).toContain("[REDACTED_PHONE]");
    expect(result1.redactedText).not.toContain("9876543210");

    const input2 = "Reach us at +91 98765 43210 or 09876543210.";
    const result2 = redactText(input2);
    expect(result2.redactedText).not.toContain("98765 43210");
  });

  it("redacts contextual OTP verification codes", () => {
    const input = "Your login OTP is 482910 for transaction approval. Do not share.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_OTP]");
    expect(result.redactedText).not.toContain("482910");
    expect(result.typesMasked).toContain("OTP");
  });

  it("redacts email addresses", () => {
    const input = "Send documents to disputes-support@unverified-domain.com for review.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_EMAIL]");
    expect(result.redactedText).not.toContain("disputes-support@unverified-domain.com");
  });

  it("redacts 16-digit credit/debit card numbers with spaces or dashes", () => {
    const input = "Refund pending for card 4532 1123 4567 8901. Enter CVV.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_CARD]");
    expect(result.redactedText).not.toContain("4532 1123 4567 8901");
  });

  it("redacts contextual bank account numbers", () => {
    const input = "Amount will be debited from A/C 9876543210123 within 1 hour.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_ACCOUNT]");
    expect(result.redactedText).not.toContain("9876543210123");
  });

  it("redacts UPI IDs", () => {
    const input = "Approve payment to merchant992@okaxis or support.billing@upi to avoid freeze.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_UPI]");
    expect(result.redactedText).not.toContain("merchant992@okaxis");
  });

  it("redacts Indian PAN card numbers", () => {
    const input = "Your PAN ABCDE1234F is not linked to your savings account.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_PAN]");
    expect(result.redactedText).not.toContain("ABCDE1234F");
  });

  it("redacts 12-digit Aadhaar numbers", () => {
    const input = "Submit Aadhaar 4829 1048 5920 for biometric verification.";
    const result = redactText(input);
    expect(result.redactedText).toContain("[REDACTED_AADHAAR]");
    expect(result.redactedText).not.toContain("4829 1048 5920");
  });

  it("redacts sensitive query parameters from URLs", () => {
    const input = "Login here: https://valtoria-union.fictional/verify?token=secretAuthToken992&user=victim";
    const result = redactText(input);
    expect(result.redactedText).toContain("https://valtoria-union.fictional/verify?[REDACTED_QUERY]");
    expect(result.redactedText).not.toContain("secretAuthToken992");
  });

  it("redacts BOTH phone number and OTP in a realistic high-urgency scam SMS", () => {
    const input = "URGENT: Electricity disconnected tonight. Pay ₹2,840. Your verification OTP is 7392. Call manager at 9876543210.";
    const result = redactText(input);

    expect(result.redactedText).toContain("[REDACTED_OTP]");
    expect(result.redactedText).toContain("[REDACTED_PHONE]");
    expect(result.redactedText).not.toContain("7392");
    expect(result.redactedText).not.toContain("9876543210");
    expect(result.maskedItemsCount).toBeGreaterThanOrEqual(2);
    expect(result.typesMasked).toContain("OTP");
    expect(result.typesMasked).toContain("Phone");
    // Verify surrounding alert text is preserved for forensic analysis
    expect(result.redactedText).toContain("URGENT: Electricity disconnected tonight");
  });
});
