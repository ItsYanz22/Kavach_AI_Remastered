/**
 * Kavach AI Remastered - Privacy Shield
 * Phase 2 Task 3 — Deterministic and On-Device PII Redaction
 *
 * GUARANTEE:
 * Raw user text is NEVER sent to the cloud for redaction.
 * Redaction is performed either purely deterministically via regex (client-side)
 * or refined on-device via Chrome's local Gemini Nano model.
 */

export interface RedactionResult {
  redactedText: string;
  maskedItemsCount: number;
  typesMasked: string[];
  originalLength: number;
  redactedLength: number;
}

// Deterministic PII Patterns (Optimized for Indian & International Financial Contexts)
export const PRIVACY_PATTERNS = {
  // 1. Phone numbers (+91, 0 prefix, spaces, dashes, 10-12 digits)
  phone: /(?:(?:\+|00)91[\s.-]?)?(?:\b[6-9]\d{4}[\s.-]?\d{5}\b|\b[6-9]\d{9}\b|\b(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b)/g,

  // 2. Email addresses
  email: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,

  // 3. OTPs & verification codes (4-8 digits near contextual keywords)
  otp: /(?:(?:otp|code|pin|verification|password|secret|one[-\s]time\s+password)[\s:]*(?:is\s*)?)(?:#?\s*)(\b\d{4,8}\b)/gi,

  // 4. Credit/Debit Card Numbers (13-19 digits with spaces or hyphens)
  card: /\b(?:\d{4}[\s-]?){3}\d{4}\b|\b\d{15,16}\b/g,

  // 5. Bank Account Numbers (9-18 digits preceded by A/C or Account keywords)
  account: /(?:(?:a\/c|acct|account|acc)[\s.:#]*(?:no|number)?[\s:]*)(\b\d{9,18}\b)/gi,

  // 6. UPI IDs (e.g., name@okhdfcbank, 9876543210@paytm)
  upi: /\b[a-zA-Z0-9._-]{2,64}@(?!gmail|yahoo|outlook|hotmail|icloud|proton)[a-zA-Z]{2,32}\b/g,

  // 7. Aadhaar Number (12 digits, often 4-4-4, starting with 2-9)
  aadhaar: /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/g,

  // 8. Indian Income Tax PAN (5 letters, 4 numbers, 1 letter)
  pan: /\b[A-Z]{5}\d{4}[A-Z]\b/g,

  // 9. Sensitive URL query parameters (tokens, sessions, auth keys in URLs)
  urlQuery: /(\bhttps?:\/\/[^\s]+?)\?([a-zA-Z0-9_=&%.\-+~:@]+)/gi,
};

/**
 * Deterministically masks all sensitive PII patterns from text.
 * Runs 100% locally in JavaScript.
 */
export function redactText(rawText: string): RedactionResult {
  if (!rawText || rawText.trim().length === 0) {
    return {
      redactedText: rawText,
      maskedItemsCount: 0,
      typesMasked: [],
      originalLength: 0,
      redactedLength: 0,
    };
  }

  let text = rawText;
  let maskedItemsCount = 0;
  const typesMasked = new Set<string>();

  // 1. Contextual OTPs (capture group 1)
  text = text.replace(PRIVACY_PATTERNS.otp, (match, code) => {
    maskedItemsCount++;
    typesMasked.add("OTP");
    return match.replace(code, "[REDACTED_OTP]");
  });

  // 2. Contextual Bank Accounts (capture group 1)
  text = text.replace(PRIVACY_PATTERNS.account, (match, acct) => {
    maskedItemsCount++;
    typesMasked.add("Bank Account");
    return match.replace(acct, "[REDACTED_ACCOUNT]");
  });

  // 3. Indian PAN
  text = text.replace(PRIVACY_PATTERNS.pan, () => {
    maskedItemsCount++;
    typesMasked.add("PAN");
    return "[REDACTED_PAN]";
  });

  // 4. Credit/Debit Cards (16 digits runs BEFORE 12-digit Aadhaar)
  text = text.replace(PRIVACY_PATTERNS.card, () => {
    maskedItemsCount++;
    typesMasked.add("Card Number");
    return "[REDACTED_CARD]";
  });

  // 5. Aadhaar Numbers (12 digits)
  text = text.replace(PRIVACY_PATTERNS.aadhaar, () => {
    maskedItemsCount++;
    typesMasked.add("Aadhaar");
    return "[REDACTED_AADHAAR]";
  });

  // 6. Email Addresses (BEFORE UPI to prevent @domain collision)
  text = text.replace(PRIVACY_PATTERNS.email, () => {
    maskedItemsCount++;
    typesMasked.add("Email");
    return "[REDACTED_EMAIL]";
  });

  // 7. UPI IDs (e.g. user@okhdfcbank, user@paytm, user@upi)
  text = text.replace(PRIVACY_PATTERNS.upi, () => {
    maskedItemsCount++;
    typesMasked.add("UPI ID");
    return "[REDACTED_UPI]";
  });

  // 8. Phone Numbers (after cards and aadhaar to prevent false collision)
  text = text.replace(PRIVACY_PATTERNS.phone, () => {
    maskedItemsCount++;
    typesMasked.add("Phone");
    return "[REDACTED_PHONE]";
  });

  // 9. Sensitive URL Queries
  text = text.replace(PRIVACY_PATTERNS.urlQuery, (match, baseUrl) => {
    maskedItemsCount++;
    typesMasked.add("URL Query Parameters");
    return `${baseUrl}?[REDACTED_QUERY]`;
  });

  return {
    redactedText: text,
    maskedItemsCount,
    typesMasked: Array.from(typesMasked),
    originalLength: rawText.length,
    redactedLength: text.length,
  };
}

/**
 * Optional on-device refinement using local Gemini Nano (Task 3b).
 * Identifies person names or physical street addresses that escape regex patterns.
 * If local model is unavailable, immediately falls back to deterministic redaction.
 * Raw text is NEVER sent to the cloud for refinement.
 */
export async function refineRedactionOnDevice(
  text: string
): Promise<RedactionResult> {
  const baseRedaction = redactText(text);

  // Check if on-device model is available
  if (typeof window === "undefined") {
    return baseRedaction;
  }

  const langModel =
    (window as any).LanguageModel ||
    (window as any).ai?.languageModel ||
    (self as any).ai?.languageModel;

  if (!langModel || typeof langModel.create !== "function") {
    return baseRedaction;
  }

  try {
    const session = await langModel.create({
      systemPrompt:
        "You are an on-device privacy filter. Replace only personal full names of private individuals and residential street addresses with [REDACTED_NAME] or [REDACTED_ADDRESS]. Do NOT remove brand names, scam keywords, URLs, or threat descriptions.",
    });

    const refined = await session.prompt(baseRedaction.redactedText);
    session.destroy?.();

    if (refined && typeof refined === "string" && refined.length > 0) {
      return {
        redactedText: refined,
        maskedItemsCount: baseRedaction.maskedItemsCount + 1,
        typesMasked: [...baseRedaction.typesMasked, "Named Entities (On-Device)"],
        originalLength: baseRedaction.originalLength,
        redactedLength: refined.length,
      };
    }
  } catch (err) {
    // If on-device Prompt API fails or times out, proceed safely with deterministic result
    console.debug("[PrivacyShield] On-device refinement skipped:", err);
  }

  return baseRedaction;
}
