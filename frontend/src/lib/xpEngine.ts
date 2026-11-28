/**
 * Kavach AI Remastered - Deterministic XP & Security Score Engine
 * Phase 3 Task 6, PM-11, PM-12 — Deterministic gamification rules in code, NOT decided by models.
 */

export interface UserRankInfo {
  levelNumber: number;
  rankTitle: string;
  currentLevelXp: number;
  nextLevelXpThreshold: number;
  progressPercentage: number;
  totalXp: number;
}

export const XP_AWARDS = {
  LESSON_COMPLETED: 50,
  QUIZ_CORRECT_ANSWER: 25,
  WAR_ROOM_RED_FLAG_SPOTTED: 20,
  WAR_ROOM_SIMULATION_WON: 100,
  SCAM_SCAN_ANALYZED: 15,
  SAFE_URL_CHECKED: 10,
} as const;

export const LEVEL_TIERS = [
  { level: 1, title: "Recruit", minXp: 0, maxXp: 250 },
  { level: 2, title: "Sentinel", minXp: 250, maxXp: 600 },
  { level: 3, title: "Guardian", minXp: 600, maxXp: 1200 },
  { level: 4, title: "Vanguard", minXp: 1200, maxXp: 2000 },
  { level: 5, title: "Kavach Master", minXp: 2000, maxXp: Infinity },
];

/**
 * Calculates user rank, title, and current level progress from total XP.
 */
export function calculateUserRank(totalXp: number): UserRankInfo {
  const safeXp = Math.max(0, totalXp || 0);

  let currentTier = LEVEL_TIERS[0];
  for (const tier of LEVEL_TIERS) {
    if (safeXp >= tier.minXp) {
      currentTier = tier;
    }
  }

  const min = currentTier.minXp;
  const max = currentTier.maxXp;
  const isMaxLevel = max === Infinity;

  const currentLevelXp = safeXp - min;
  const nextLevelXpThreshold = isMaxLevel ? 1000 : max - min;
  const progressPercentage = isMaxLevel
    ? 100
    : Math.min(100, Math.max(0, Math.round((currentLevelXp / nextLevelXpThreshold) * 100)));

  return {
    levelNumber: currentTier.level,
    rankTitle: currentTier.title,
    currentLevelXp,
    nextLevelXpThreshold,
    progressPercentage,
    totalXp: safeXp,
  };
}

/**
 * Deterministic Security Score Calculation (0 to 100)
 * Base: 70
 * Rewards: +5 per completed module, +2 per detected scam, +1 per clean scan
 * Penalties: -10 per simulation compromised
 */
export function calculateSecurityScore(metrics: {
  lessonsCompleted: number;
  scamsIdentified: number;
  simulationsCompleted: number;
  simulationsCompromised: number;
}): number {
  const {
    lessonsCompleted = 0,
    scamsIdentified = 0,
    simulationsCompleted = 0,
    simulationsCompromised = 0,
  } = metrics;

  const rawScore =
    70 +
    lessonsCompleted * 5 +
    scamsIdentified * 2 +
    simulationsCompleted * 3 -
    simulationsCompromised * 10;

  return Math.min(100, Math.max(20, Math.round(rawScore)));
}
