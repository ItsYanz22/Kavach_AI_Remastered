/**
 * Kavach AI Remastered - Deep Analysis Policy & Schemas
 * Phase 2 Task 6 — Cloud-Only In-Depth Scam Forensics (Requires explicit consent)
 */

import { Schema } from "firebase/ai";
import { DeepAnalysisResult } from "../types";

export const DEEP_ANALYSIS_SYSTEM_PROMPT = `You are the Kavach AI Senior Cyber Intelligence Analyst.
You are performing a comprehensive forensic deconstruction of a suspected cyber fraud attempt on pre-redacted text.
Your objective:
1. Explain the likely scammer playbook (step-by-step psychological progression).
2. State the scammer's ultimate financial or data objective.
3. Identify specific psychological manipulation triggers used (urgency, authority, fear, social proof, greed).
4. Outline exact defensive steps the recipient must take immediately.
5. List official Indian cybercrime reporting authorities (e.g. National Cyber Crime Reporting Portal cybercrime.gov.in, 1930 helpline, Chakshu portal).
6. Provide an urgency assessment and a persistent prevention takeaway.`;

export const deepAnalysisSchema = Schema.object({
  properties: {
    likelyPlaybook: Schema.string({
      description: "Detailed chronological explanation of the attacker's scheme",
    }),
    scammerObjective: Schema.string({
      description: "Primary target: account drainage, credential harvesting, malware, or extortion",
    }),
    psychologicalTriggers: Schema.array({
      items: Schema.string(),
      description: "Psychological coercion techniques deployed",
    }),
    recommendedSteps: Schema.array({
      items: Schema.string(),
      description: "Ordered action checklist to mitigate damages",
    }),
    reportingAuthorities: Schema.array({
      items: Schema.string(),
      description: "Official statutory portals and helplines for reporting",
    }),
    urgencyAssessment: Schema.string({
      description: "Assessment of how rapidly the user must react",
    }),
    preventionTip: Schema.string({
      description: "Permanent security rule to remember for this category",
    }),
  },
});

export const DEFAULT_FALLBACK_DEEP_ANALYSIS: DeepAnalysisResult = {
  likelyPlaybook:
    "The attacker initiates contact through an unsolicited notification with simulated urgency to compel panic before the victim can verify credentials.",
  scammerObjective: "Direct financial extraction or credential theft",
  psychologicalTriggers: ["Artificial urgency", "False authority"],
  recommendedSteps: [
    "Cease all communication with the suspicious sender immediately.",
    "Do not click links or call provided numbers.",
    "Report the incident on the National Cyber Crime Reporting Portal (cybercrime.gov.in) or call 1930.",
  ],
  reportingAuthorities: [
    "National Cyber Crime Reporting Portal (cybercrime.gov.in)",
    "National Cyber Helpline: 1930",
    "Chakshu Facility (sancharsaathi.gov.in)",
  ],
  urgencyAssessment: "High: Take immediate preventive steps.",
  preventionTip:
    "Government bodies and legitimate financial institutions never demand immediate payments through external shortlinks or personal phone numbers.",
};
