/**
 * Kavach AI Remastered - Hybrid AI Router Engine
 * Phase 2 Task 1 — Central Public Router API
 *
 * Implements:
 *  - Single public entry point: `runTask(taskName, input, options)`
 *  - Policy-based execution (mode, schemas, budgets, privacy guards)
 *  - Generative model instance caching (Fact F10)
 *  - Automatic pre-fallback redaction (Privacy Shield)
 *  - Offline resilience & structured error taxonomy (Fact F15)
 *  - Robust JSON parsing with one repair retry
 */

import {
  getGenerativeModel,
  InferenceMode,
  InferenceSource as SdkInferenceSource,
  GenerativeModel,
} from "firebase/ai";
import { ai } from "@/ai/client";
import { checkOnDeviceAvailability } from "@/ai/deviceModel";
import { getKavachConfig } from "@/lib/remoteConfig";
import { isWithinDeviceBudget, estimateTokens } from "./budget";
import { redactText } from "./privacy";
import { executeUrlCheck } from "./urlAnalyzer";
import {
  RouterTaskName,
  TaskResult,
  TaskOptions,
  InferenceSource,
  ScamVerdict,
  DeepAnalysisResult,
  UrlCheckResult,
  WarRoomChatResult,
  LearningQuizResult,
} from "./types";
import { createKavachError } from "./errors";
import {
  scamVerdictSchema,
  SCAM_VERDICT_SYSTEM_PROMPT,
  DEFAULT_FALLBACK_VERDICT,
} from "./policies/scamVerdictPolicy";
import {
  deepAnalysisSchema,
  DEEP_ANALYSIS_SYSTEM_PROMPT,
  DEFAULT_FALLBACK_DEEP_ANALYSIS,
} from "./policies/deepAnalysisPolicy";
import { getWarRoomSystemPrompt } from "./policies/warRoomPolicy";
import {
  learningQuizSchema,
  QUIZ_GEN_SYSTEM_PROMPT,
  DEFAULT_FALLBACK_QUIZ,
} from "./policies/learningPolicy";

// Model Instance Cache (Fact F10: cache models per unique configuration)
const modelCache = new Map<string, GenerativeModel>();

function getCachedModel(cacheKey: string, factory: () => GenerativeModel): GenerativeModel {
  if (!modelCache.has(cacheKey)) {
    modelCache.set(cacheKey, factory());
  }
  return modelCache.get(cacheKey)!;
}

/**
 * Robust JSON extraction and one-repair retry parser (Task 11)
 */
export function parseModelJsonResponse<T>(rawText: string, fallbackDefault: T): T {
  if (!rawText || typeof rawText !== "string") {
    return fallbackDefault;
  }

  // 1. Strip markdown fences if present
  let clean = rawText.trim();
  if (clean.startsWith("```json")) {
    clean = clean.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (clean.startsWith("```")) {
    clean = clean.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  // 2. Direct JSON Parse Attempt
  try {
    return JSON.parse(clean) as T;
  } catch (firstErr) {
    console.warn("[Router] Direct JSON parse failed, attempting repair pass:", firstErr);
  }

  // 3. Repair Pass: Extract first valid JSON object block { ... }
  try {
    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const extracted = clean.substring(firstBrace, lastBrace + 1);
      return JSON.parse(extracted) as T;
    }
  } catch (secondErr) {
    console.warn("[Router] JSON block extraction failed:", secondErr);
  }

  // 4. Return typed fallback if unrecoverable
  return fallbackDefault;
}

/**
 * Central Public Router API
 */
export async function runTask<T = any>(
  taskName: RouterTaskName,
  input: any,
  options: TaskOptions = {}
): Promise<TaskResult<T>> {
  const startTime = performance.now();
  const isOnline = typeof navigator !== "undefined" ? navigator.onLine : true;
  const config = getKavachConfig();
  const cloudModel = config.cloudModelName;
  const budgetLimit = config.onDeviceBudgetThreshold;

  // -------------------------------------------------------------
  // TASK 1: urlCheck (Pure-code lexical + optional on-device explanation)
  // -------------------------------------------------------------
  if (taskName === "urlCheck") {
    const rawUrl = typeof input === "string" ? input : input?.url || "";
    const result = await executeUrlCheck(rawUrl);
    const latencyMs = Math.round(performance.now() - startTime);
    return {
      data: result as unknown as T,
      inferenceSource: "LOCAL_HEURISTIC",
      latencyMs,
      redacted: false,
    };
  }

  // -------------------------------------------------------------
  // TASK 2: deepAnalysis (Cloud only, requires explicit consent)
  // -------------------------------------------------------------
  if (taskName === "deepAnalysis") {
    if (!options.consentGiven) {
      throw createKavachError(
        "NeedsConsent",
        "Deep analysis requires explicit user consent before cloud submission."
      );
    }

    if (!isOnline) {
      throw createKavachError(
        "Offline",
        "Internet connection required for Cloud Deep Analysis."
      );
    }

    const rawText = typeof input === "string" ? input : input?.text || "";
    const redaction = redactText(rawText);

    console.debug(`[Router] Using cloud model '${cloudModel}' for task 'deepAnalysis' (Remote Config)`);

    const model = getCachedModel(`deep_analysis_cloud_${cloudModel}`, () =>
      getGenerativeModel(ai, {
        mode: InferenceMode.ONLY_IN_CLOUD,
        inCloudParams: {
          model: cloudModel,
          systemInstruction: DEEP_ANALYSIS_SYSTEM_PROMPT,
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: deepAnalysisSchema,
          },
        },
      })
    );

    const prompt = `Perform comprehensive forensic scam analysis on this pre-redacted text:\n\n"""\n${redaction.redactedText}\n"""`;
    const resp = await model.generateContent(prompt);
    const textOutput = resp.response.text();
    const parsed = parseModelJsonResponse<DeepAnalysisResult>(
      textOutput,
      DEFAULT_FALLBACK_DEEP_ANALYSIS
    );

    const latencyMs = Math.round(performance.now() - startTime);
    return {
      data: parsed as unknown as T,
      inferenceSource: "IN_CLOUD",
      latencyMs,
      redacted: true,
      maskedItemsCount: redaction.maskedItemsCount,
    };
  }

  // -------------------------------------------------------------
  // TASK 3: scamVerdictText (Hybrid PREFER_ON_DEVICE)
  // -------------------------------------------------------------
  if (taskName === "scamVerdictText") {
    const rawText = typeof input === "string" ? input : input?.text || "";
    const budget = estimateTokens(rawText, budgetLimit);
    const availability = await checkOnDeviceAvailability();

    let targetMode: InferenceMode = InferenceMode.PREFER_ON_DEVICE;
    let willFallbackToCloud = false;
    let fallbackReason: string | undefined = undefined;

    if (options.forceCloud) {
      targetMode = InferenceMode.ONLY_IN_CLOUD;
      willFallbackToCloud = true;
      fallbackReason = "User requested cloud inference";
    } else if (options.forceOnDevice) {
      targetMode = InferenceMode.ONLY_ON_DEVICE;
    } else if (budget.hasDevanagari) {
      targetMode = InferenceMode.PREFER_IN_CLOUD;
      willFallbackToCloud = true;
      fallbackReason = "Devanagari/Hindi script routed to cloud for forensic accuracy (Fact F12)";
    } else if (!budget.isWithinBudget) {
      targetMode = InferenceMode.PREFER_IN_CLOUD;
      willFallbackToCloud = true;
      fallbackReason = `Input exceeds on-device budget (${budget.estimatedTokens} tokens > ${budget.threshold})`;
    } else if (availability !== "readily" && availability !== "available") {
      willFallbackToCloud = true;
      fallbackReason = `On-device model not ready (${availability})`;
    }

    if (willFallbackToCloud && !isOnline) {
      throw createKavachError(
        "Offline",
        "Network connection offline and local model cannot process this input."
      );
    }

    // Apply pre-fallback redaction if going to cloud
    let processedText = rawText;
    let isRedacted = false;
    let maskedCount = 0;

    if (willFallbackToCloud && !options.skipRedaction) {
      const redaction = redactText(rawText);
      processedText = redaction.redactedText;
      isRedacted = true;
      maskedCount = redaction.maskedItemsCount;
      console.debug("[Router] Pre-fallback redaction applied for cloud transmission:", {
        maskedItems: maskedCount,
        types: redaction.typesMasked,
      });
    }

    if (willFallbackToCloud) {
      console.debug(`[Router] Using cloud model '${cloudModel}' for task 'scamVerdictText' (Remote Config)`);
    }

    const cacheKey = `scam_verdict_${targetMode}_${cloudModel}`;
    const model = getCachedModel(cacheKey, () =>
      getGenerativeModel(ai, {
        mode: targetMode,
        inCloudParams: {
          model: cloudModel,
          systemInstruction: SCAM_VERDICT_SYSTEM_PROMPT,
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: scamVerdictSchema,
          },
        },
        onDeviceParams: {
          systemPrompt: SCAM_VERDICT_SYSTEM_PROMPT,
          promptOptions: {
            responseConstraint: scamVerdictSchema,
          },
        },
      })
    );

    const prompt = `Analyze this message and deliver the structured scam evaluation:\n"${processedText}"`;
    const resp = await model.generateContent(prompt);
    const textOutput = resp.response.text();
    const parsed = parseModelJsonResponse<ScamVerdict>(
      textOutput,
      DEFAULT_FALLBACK_VERDICT
    );

    const rawSource = resp.response.inferenceSource;
    const inferenceSource: InferenceSource =
      rawSource === SdkInferenceSource.ON_DEVICE ? "ON_DEVICE" : "IN_CLOUD";

    const latencyMs = Math.round(performance.now() - startTime);

    return {
      data: parsed as unknown as T,
      inferenceSource,
      latencyMs,
      redacted: isRedacted,
      maskedItemsCount: maskedCount,
      fellBackReason: inferenceSource === "IN_CLOUD" ? fallbackReason : undefined,
    };
  }

  // -------------------------------------------------------------
  // TASK 4: warRoomChat (Cloud multi-turn simulation with fictional brands)
  // -------------------------------------------------------------
  if (taskName === "warRoomChat") {
    if (!isOnline) {
      throw createKavachError(
        "Offline",
        "War Room simulation requires internet connectivity."
      );
    }

    const { messages, scenario } = input || {};
    const systemPrompt = getWarRoomSystemPrompt({
      persona: scenario?.attacker_persona || "Suspicious Representative",
      scenarioType: scenario?.scenario_type || "Social Engineering",
      goal: scenario?.conversation_goal || "Elicit credentials",
    });

    const model = getCachedModel(`war_room_chat_${cloudModel}`, () =>
      getGenerativeModel(ai, {
        mode: InferenceMode.ONLY_IN_CLOUD,
        inCloudParams: {
          model: cloudModel,
          systemInstruction: systemPrompt,
        },
      })
    );

    // Format chat prompt with conversation history
    const conversationHistory = Array.isArray(messages)
      ? messages
          .map((m: any) => `${m.role === "user" ? "Trainee" : "Attacker"}: ${m.content}`)
          .join("\n")
      : "";

    const prompt = `Current simulation transcript:\n${conversationHistory}\n\nRespond as the attacker in under 3 sentences:`;
    const resp = await model.generateContent(prompt);
    const replyText = resp.response.text().trim();

    let isTerminal = false;
    let score: number | undefined = undefined;
    let feedback: string | undefined = undefined;

    // Check for simulation end token
    if (replyText.includes("[[SIMULATION_END]]:")) {
      isTerminal = true;
      const parts = replyText.split("[[SIMULATION_END]]:");
      const cleanReply = parts[0].trim();
      try {
        const meta = JSON.parse(parts[1].trim());
        score = meta.score;
        feedback = meta.feedback;
      } catch (e) {
        score = 80;
      }
      const latencyMs = Math.round(performance.now() - startTime);
      return {
        data: {
          reply: cleanReply,
          isTerminal: true,
          dangerLevel: "high",
          tacticUsed: scenario?.manipulation_tactics?.[0] || "urgency",
          debriefScore: score,
          debriefFeedback: feedback,
        } as unknown as T,
        inferenceSource: "IN_CLOUD",
        latencyMs,
        redacted: false,
      };
    }

    const latencyMs = Math.round(performance.now() - startTime);
    return {
      data: {
        reply: replyText,
        isTerminal: false,
        dangerLevel: "medium",
        tacticUsed: scenario?.manipulation_tactics?.[0] || "pressure",
      } as unknown as T,
      inferenceSource: "IN_CLOUD",
      latencyMs,
      redacted: false,
    };
  }

  // -------------------------------------------------------------
  // TASK 5: learningQuiz (PREFER_ON_DEVICE from static lesson text)
  // -------------------------------------------------------------
  if (taskName === "learningQuiz") {
    const lessonText = typeof input === "string" ? input : input?.lessonText || "";
    const moduleId = input?.moduleId || "general";

    const model = getCachedModel(`learning_quiz_${cloudModel}`, () =>
      getGenerativeModel(ai, {
        mode: InferenceMode.PREFER_ON_DEVICE,
        inCloudParams: {
          model: cloudModel,
          systemInstruction: QUIZ_GEN_SYSTEM_PROMPT,
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: learningQuizSchema,
          },
        },
        onDeviceParams: {
          systemPrompt: QUIZ_GEN_SYSTEM_PROMPT,
          promptOptions: {
            responseConstraint: learningQuizSchema,
          },
        },
      })
    );

    const prompt = `Module ID: ${moduleId}\nGenerate 3 quiz questions based on this lesson content:\n${lessonText}`;
    const resp = await model.generateContent(prompt);
    const textOutput = resp.response.text();
    const parsed = parseModelJsonResponse<LearningQuizResult>(
      textOutput,
      DEFAULT_FALLBACK_QUIZ
    );

    const rawSource = resp.response.inferenceSource;
    const inferenceSource: InferenceSource =
      rawSource === SdkInferenceSource.ON_DEVICE ? "ON_DEVICE" : "IN_CLOUD";

    const latencyMs = Math.round(performance.now() - startTime);
    return {
      data: parsed as unknown as T,
      inferenceSource,
      latencyMs,
      redacted: false,
    };
  }

  throw createKavachError(
    "UnknownError",
    `Unsupported router task name: ${taskName}`
  );
}
