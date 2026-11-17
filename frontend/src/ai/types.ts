/**
 * Kavach AI Remastered - Hybrid AI Router Types & Contracts
 * Phase 2 — Public API Definitions
 */

import { Schema } from "firebase/ai";

export type InferenceSource = "ON_DEVICE" | "IN_CLOUD" | "LOCAL_HEURISTIC";

export type RouterTaskName =
  | "scamVerdictText"
  | "scamVerdictImage"
  | "deepAnalysis"
  | "urlCheck"
  | "warRoomChat"
  | "learningQuiz"
  | "learningFeedback";

export interface TaskResult<T> {
  data: T;
  inferenceSource: InferenceSource;
  latencyMs: number;
  redacted: boolean;
  fellBackReason?: string;
  maskedItemsCount?: number;
}

export interface TaskOptions {
  preferOnDevice?: boolean;
  forceCloud?: boolean;
  forceOnDevice?: boolean;
  consentGiven?: boolean;
  skipRedaction?: boolean;
  systemPromptOverride?: string;
}

/**
 * Structured Output for Scam Verdict
 */
export interface ScamVerdict {
  riskLevel: "safe" | "suspicious" | "scam";
  confidence: "low" | "medium" | "high";
  scamType: string;
  redFlags: string[];
  safeActions: string[];
  explanation: string;
  highlightSpans?: string[];
}

/**
 * Structured Output for Deep Analysis
 */
export interface DeepAnalysisResult {
  likelyPlaybook: string;
  scammerObjective: string;
  psychologicalTriggers: string[];
  recommendedSteps: string[];
  reportingAuthorities: string[];
  urgencyAssessment: string;
  preventionTip: string;
}

/**
 * Lexical Analysis Finding
 */
export interface UrlLexicalFinding {
  rule: string;
  severity: "info" | "warn" | "danger";
  description: string;
}

/**
 * Structured Output for URL Check
 */
export interface UrlCheckResult {
  url: string;
  riskLevel: "safe" | "suspicious" | "scam";
  riskScore: number; // 0 to 100
  lexicalFindings: UrlLexicalFinding[];
  plainExplanation: string;
  disclaimer: string;
}

/**
 * Multi-Turn War Room Message & Debrief
 */
export interface WarRoomChatMessage {
  role: "user" | "model" | "system";
  content: string;
  timestamp?: number;
}

export interface WarRoomChatResult {
  reply: string;
  isTerminal: boolean;
  dangerLevel: "low" | "medium" | "high" | "critical";
  tacticUsed: string;
  debriefScore?: number;
  debriefFeedback?: string;
}

/**
 * Learning Quiz Question
 */
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningQuizResult {
  moduleId: string;
  questions: QuizQuestion[];
}

export interface LearningFeedbackResult {
  isCorrect: boolean;
  explanation: string;
  xpEarned: number;
  keyTakeaway: string;
}
