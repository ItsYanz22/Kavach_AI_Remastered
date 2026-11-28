/**
 * Kavach AI Remastered - Deterministic Achievement Unlock Rules
 * Phase 3 Task PM-13 — Deterministic milestone verification.
 */

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  glyph: string;
  unlockedAt?: number;
}

export const ACHIEVEMENTS_REGISTRY: AchievementBadge[] = [
  {
    id: "first_scan",
    title: "First Perimeter Check",
    description: "Analyzed your first suspicious message or URL.",
    glyph: "shield",
  },
  {
    id: "on_device_pioneer",
    title: "On-Device Pioneer",
    description: "Successfully executed an on-device Gemini Nano evaluation.",
    glyph: "cpu",
  },
  {
    id: "iron_armor",
    title: "Iron Armor",
    description: "Neutralized a War Room social engineering attack without compromise.",
    glyph: "shield-check",
  },
  {
    id: "phishing_buster",
    title: "Phishing Hunter",
    description: "Identified 3 deceptive scams across SMS and messaging channels.",
    glyph: "detective",
  },
  {
    id: "privacy_champion",
    title: "Privacy Shield Bearer",
    description: "Analyzed a message with deterministic PII masking active.",
    glyph: "lock",
  },
  {
    id: "golden_scholar",
    title: "Cyber Defense Scholar",
    description: "Completed interactive defense lessons with high quiz accuracy.",
    glyph: "graduation-cap",
  },
];

export function checkUnlockedAchievements(userMetrics: {
  totalScans: number;
  onDeviceScans: number;
  scamsDetected: number;
  simulationsWon: number;
  lessonsFinished: number;
  redactedScans: number;
}): AchievementBadge[] {
  const unlocked: AchievementBadge[] = [];

  if (userMetrics.totalScans >= 1) {
    unlocked.push(ACHIEVEMENTS_REGISTRY[0]);
  }
  if (userMetrics.onDeviceScans >= 1) {
    unlocked.push(ACHIEVEMENTS_REGISTRY[1]);
  }
  if (userMetrics.simulationsWon >= 1) {
    unlocked.push(ACHIEVEMENTS_REGISTRY[2]);
  }
  if (userMetrics.scamsDetected >= 3) {
    unlocked.push(ACHIEVEMENTS_REGISTRY[3]);
  }
  if (userMetrics.redactedScans >= 1) {
    unlocked.push(ACHIEVEMENTS_REGISTRY[4]);
  }
  if (userMetrics.lessonsFinished >= 3) {
    unlocked.push(ACHIEVEMENTS_REGISTRY[5]);
  }

  return unlocked;
}
