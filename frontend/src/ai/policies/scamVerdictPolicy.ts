/**
 * Kavach AI Remastered - Scam Verdict Policy & Schemas
 * Phase 2 Task 4, PM-2, PM-3, PM-9, PM-10
 */

import { Schema } from "firebase/ai";
import { ScamVerdict } from "../types";

export const SCAM_VERDICT_SYSTEM_PROMPT = `You are Kavach AI, an expert digital fraud investigator and scam defense analyst.
Analyze the user's message objectively and deliver a structured risk assessment.
Rules:
1. Classify riskLevel strictly as 'safe', 'suspicious', or 'scam'.
2. Provide confidence as 'low', 'medium', or 'high'.
3. Identify scamType (e.g. 'UPI Collect Fraud', 'Electricity Bill Disconnection Scam', 'Bank KYC Suspension Phishing', 'Lottery/Prize Trap', 'Job Recruitment Scam', 'Legitimate Notification').
4. List concrete redFlags observed in the text (e.g., artificial urgency, spoofed shortener links, requests for OTP or UPI PIN, threats of disconnection).
5. Provide safeActions: actionable defensive next steps for the user (e.g. 'Do not click the link', 'Never enter UPI PIN to receive money', 'Contact official customer support directly').
6. Extract highlightSpans: exact substrings from the message that serve as deceptive triggers.
7. Return an objective explanation in 2-3 sentences.`;

/**
 * Native Firebase AI Logic Schema for structured output
 */
export const scamVerdictSchema = Schema.object({
  properties: {
    riskLevel: Schema.enumString({
      enum: ["safe", "suspicious", "scam"],
      description: "Final verdict classification of the message",
    }),
    confidence: Schema.enumString({
      enum: ["low", "medium", "high"],
      description: "Model confidence in this assessment",
    }),
    scamType: Schema.string({
      description: "Specific typology of scam or valid communication category",
    }),
    redFlags: Schema.array({
      items: Schema.string(),
      description: "Specific deceptive triggers and threat indicators observed",
    }),
    safeActions: Schema.array({
      items: Schema.string(),
      description: "Concrete actions the user should take immediately to remain safe",
    }),
    explanation: Schema.string({
      description: "Concise 2-3 sentence forensic reasoning",
    }),
    highlightSpans: Schema.array({
      items: Schema.string(),
      description: "Exact key phrases in the message that represent threats",
    }),
  },
});

export const DEFAULT_FALLBACK_VERDICT: ScamVerdict = {
  riskLevel: "suspicious",
  confidence: "low",
  scamType: "Unverified Communication",
  redFlags: ["Analysis completed via heuristic fallback"],
  safeActions: [
    "Verify the sender's identity through official channels",
    "Never share OTPs, passwords, or UPI PINs",
  ],
  explanation:
    "Kavach AI completed a defensive evaluation. Exercise caution and verify the source before responding.",
  highlightSpans: [],
};
