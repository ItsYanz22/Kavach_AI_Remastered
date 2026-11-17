/**
 * Kavach AI Remastered - Structured Error Taxonomy
 * Phase 2 Task 11 — Maps all AI execution errors to user-facing explanations.
 */

export type KavachErrorCode =
  | "ModelUnavailable"
  | "DownloadInProgress"
  | "OverBudget"
  | "Offline"
  | "AppCheckFailed"
  | "QuotaExceeded"
  | "InvalidJson"
  | "NeedsConsent"
  | "UnknownError";

export class KavachError extends Error {
  public readonly code: KavachErrorCode;
  public readonly userFacingMessage: string;
  public readonly technicalDetails?: string;

  constructor(
    code: KavachErrorCode,
    userFacingMessage: string,
    technicalDetails?: string
  ) {
    super(`[${code}] ${userFacingMessage}`);
    this.name = "KavachError";
    this.code = code;
    this.userFacingMessage = userFacingMessage;
    this.technicalDetails = technicalDetails;
  }
}

export const ERROR_MESSAGES: Record<KavachErrorCode, string> = {
  ModelUnavailable:
    "On-device Gemini Nano is not available in this browser. Running analysis securely via Firebase Cloud.",
  DownloadInProgress:
    "The on-device AI model is currently downloading. Cloud fallback is handling your request in the meantime.",
  OverBudget:
    "The input exceeds the on-device token limit. It was automatically redacted and routed to the cloud model.",
  Offline:
    "Internet connection required for this cloud operation. Please reconnect to continue.",
  AppCheckFailed:
    "Security verification (Firebase App Check) failed. Please refresh the page or verify authorized domain.",
  QuotaExceeded:
    "AI cloud quota limit reached. Please wait a moment before submitting another request.",
  InvalidJson:
    "The model returned an unexpected response format. A fallback evaluation has been provided.",
  NeedsConsent:
    "Cloud Deep Analysis requires your consent to send redacted text. Please review and confirm.",
  UnknownError:
    "An unexpected error occurred during security analysis. Please try again.",
};

export function createKavachError(
  code: KavachErrorCode,
  details?: string,
  customMessage?: string
): KavachError {
  const message = customMessage || ERROR_MESSAGES[code];
  return new KavachError(code, message, details);
}
