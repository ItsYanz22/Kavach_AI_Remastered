/**
 * Firebase AI Logic Client for Kavach AI Remastered
 * Uses GoogleAIBackend provider per Hackathon Requirement R1
 */

import { getAI, GoogleAIBackend, AI } from "firebase/ai";
import { app } from "@/lib/firebase";

export const ai: AI = getAI(app, {
  backend: new GoogleAIBackend(),
});

export default ai;
