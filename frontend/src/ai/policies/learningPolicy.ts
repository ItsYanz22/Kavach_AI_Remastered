/**
 * Kavach AI Remastered - Learning Hub Policy & Schemas
 * Phase 2 Task 9, PM-14 — On-device Quiz Generation and Interactive Feedback
 */

import { Schema } from "firebase/ai";
import { LearningQuizResult, LearningFeedbackResult } from "../types";

export const QUIZ_GEN_SYSTEM_PROMPT = `You are the Kavach AI Educational Coach.
Given a cyber defense lesson text, generate 3 high-yield multiple-choice test questions.
Each question must test practical reflex recognition (identifying deception indicators, correct safe actions).
Provide 4 plausible options, the index of the single correct answer (0-3), and a clear explanatory rationale.`;

export const learningQuizSchema = Schema.object({
  properties: {
    moduleId: Schema.string({
      description: "Identifier of the module being assessed",
    }),
    questions: Schema.array({
      items: Schema.object({
        properties: {
          id: Schema.string({ description: "Question identifier (e.g. q1)" }),
          question: Schema.string({ description: "Scenario question text" }),
          options: Schema.array({
            items: Schema.string(),
            description: "List of 4 potential answers",
          }),
          correctIndex: Schema.integer({
            description: "Zero-based index of correct option (0-3)",
          }),
          explanation: Schema.string({
            description: "Why this choice is correct and others are deceptive",
          }),
        },
      }),
      description: "List of multiple-choice questions",
    }),
  },
});

export const DEFAULT_FALLBACK_QUIZ: LearningQuizResult = {
  moduleId: "core_defense",
  questions: [
    {
      id: "q1",
      question:
        "You receive an SMS stating your electricity will be disconnected tonight unless you pay ₹2,840 via an attached bit.ly link. What is the safest immediate action?",
      options: [
        "Click the link to verify the bill balance.",
        "Reply STOP to cancel the message.",
        "Check your bill status on your electricity board's official consumer portal or mobile app.",
        "Call the mobile number in the SMS to speak with the verification desk.",
      ],
      correctIndex: 2,
      explanation:
        "Disconnection threats with shortlinks are classic panic traps. Always verify billing exclusively via the official power provider's portal.",
    },
    {
      id: "q2",
      question:
        "A caller claims to be from your bank's fraud unit and asks you to approve a UPI collect request to reverse an unauthorized transaction. Will entering your UPI PIN reverse it?",
      options: [
        "Yes, entering the PIN cancels the charge.",
        "No, entering a UPI PIN always authorizes money to LEAVE your account.",
        "Only if you enter your ATM PIN instead.",
        "Yes, if the amount requested is ₹0.",
      ],
      correctIndex: 1,
      explanation:
        "A UPI PIN is strictly used to debit funds from your account. You NEVER enter a PIN to receive a refund or reverse a charge.",
    },
    {
      id: "q3",
      question:
        "What is the first step you should take if you suspect you shared sensitive financial details with a scammer?",
      options: [
        "Delete your WhatsApp account.",
        "Immediately notify your bank to freeze impacted cards/accounts and call the 1930 cyber helpline.",
        "Wait 24 hours to see if any money is actually deducted.",
        "Search online for private recovery hackers to get your data back.",
      ],
      correctIndex: 1,
      explanation:
        "Rapid notification to your financial institution and calling 1930 enables golden-hour inter-bank freezing of unauthorized outflows.",
    },
  ],
};
