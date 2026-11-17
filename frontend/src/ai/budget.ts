/**
 * Kavach AI Remastered - Token Budget Guard
 * Phase 2 Task 2 — On-Device Token Capacity Estimation
 *
 * NOTE: `countTokens` is not exposed in the client-side Chrome Prompt API / Hybrid SDK.
 * Therefore, this module uses a conservative character-based estimation heuristic:
 *  - Standard Latin/English text: ~4 characters per token (conservative 3.5 chars/token).
 *  - Devanagari/Indic scripts: ~1.5 to 2 characters per token due to UTF-8 multi-byte glyphs.
 *
 * The budget threshold will be dynamically configurable via Firebase Remote Config in Phase 3.
 * Default hardcoded threshold: 1,500 tokens (safe margin below Gemini Nano's ~2k-4k context window).
 */

export const DEFAULT_DEVICE_TOKEN_THRESHOLD = 1500;

export interface TokenEstimation {
  estimatedTokens: number;
  characterCount: number;
  hasDevanagari: boolean;
  isWithinBudget: boolean;
  threshold: number;
}

/**
 * Estimates token count conservatively based on script and character density.
 * NOTE: This is explicitly an estimate because countTokens is not available on-device.
 */
export function estimateTokens(
  text: string,
  threshold = DEFAULT_DEVICE_TOKEN_THRESHOLD
): TokenEstimation {
  if (!text || text.trim().length === 0) {
    return {
      estimatedTokens: 0,
      characterCount: 0,
      hasDevanagari: false,
      isWithinBudget: true,
      threshold,
    };
  }

  const charCount = text.length;

  // Detect Devanagari characters (\u0900-\u097F)
  const devanagariMatches = text.match(/[\u0900-\u097F]/g);
  const devanagariCount = devanagariMatches ? devanagariMatches.length : 0;
  const hasDevanagari = devanagariCount > 0;

  // Devanagari text tokenizes at ~1.8 chars/token; Latin/English at ~3.5 chars/token
  const latinCount = charCount - devanagariCount;
  const devanagariTokens = Math.ceil(devanagariCount / 1.8);
  const latinTokens = Math.ceil(latinCount / 3.5);

  const estimatedTokens = devanagariTokens + latinTokens;
  const isWithinBudget = estimatedTokens <= threshold;

  return {
    estimatedTokens,
    characterCount: charCount,
    hasDevanagari,
    isWithinBudget,
    threshold,
  };
}

/**
 * Quick predicate to check if input fits within the on-device token limit.
 */
export function isWithinDeviceBudget(
  text: string,
  threshold = DEFAULT_DEVICE_TOKEN_THRESHOLD
): boolean {
  return estimateTokens(text, threshold).isWithinBudget;
}
