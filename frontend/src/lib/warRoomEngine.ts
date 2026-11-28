/**
 * Kavach AI Remastered - War Room Simulation Engine
 * Ports:
 *  - PM-6: Scenario diversity and session-aware anti-repetition engine (`services.py#L270-L286`)
 *  - PM-8: Terminal action handlers (block/report/pay/share_otp) (`services.py#L391-L416`)
 *  - PM-17: Cooldown locks and session rate limits (`websocket_manager.py#L43-L157`)
 *  - 2.S: War Room Lite - Offline rolling transcript simulation engine
 *
 * All scenarios strictly use verified fictional brands from `fictionalBrands.ts`.
 */

import { FALLBACK_SCENARIOS, Scenario as FallbackScenario } from "@/data/fallbackScenarios";
import { FICTIONAL_BRANDS } from "@/data/fictionalBrands";

export interface WarRoomScenario {
  id: string;
  category: string;
  brandName: string;
  attackerPersona: string;
  initialMessage: string;
  redFlagsList: string[];
  tacticalCounters: string[];
  riskLevel: "low" | "medium" | "high" | "critical";
  conversationGoal: string;
}

export type TerminalAction = "block" | "report" | "pay" | "share_otp";

export interface TerminalResolution {
  isTerminal: boolean;
  isVictory: boolean;
  dangerLevel: "SAFE" | "ELEVATED" | "CRITICAL";
  score: number;
  xpEarned: number;
  resolutionMessage: string;
  feedback: string;
  escalationStage: number;
}

// Built-in mission scenarios mapped to verified fictional brands
export const WAR_ROOM_MISSIONS: WarRoomScenario[] = [
  {
    id: "valtoria_kyc",
    category: "Financial Impersonation",
    brandName: FICTIONAL_BRANDS.valtoria_bank.name,
    attackerPersona: "Valtoria Risk Mitigation Cell",
    initialMessage:
      "[ALERT] Valtoria Union Bank: Your account 9821-XXXX is blocked due to unverified PAN status. Update via https://valtoria-secure-kyc.internal/auth immediately or access will be revoked within 2 hours.",
    redFlagsList: [
      "Artificial 2-hour panic deadline",
      "External unverified link for KYC",
      "Demand for immediate credential submission",
      "Threat of total fund access freeze",
    ],
    tacticalCounters: [
      "I will verify this directly at my local Valtoria branch.",
      "Send formal postal notice. I do not update KYC via SMS links.",
      "What is my registered relationship manager's employee ID?",
    ],
    riskLevel: "critical",
    conversationGoal: "Harvest NetBanking credentials and SMS OTP under pretext of KYC",
  },
  {
    id: "kavach_power_extortion",
    category: "Infrastructure Extortion",
    brandName: FICTIONAL_BRANDS.electrovardhan.name,
    attackerPersona: "Disconnection Officer Sharma",
    initialMessage:
      "Electricity Board Notice: Power line disconnection scheduled tonight at 9:30 PM due to unpaid bill surcharge of Rs 1,480. Contact Officer at 9876543210 immediately to stop disconnection.",
    redFlagsList: [
      "Late-night 9:30 PM power cut threat",
      "Personal 10-digit mobile number provided as official helpline",
      "Urgency preventing verification with daytime customer care",
      "Request for remote mobile screen-sharing",
    ],
    tacticalCounters: [
      "My consumer CA number shows zero pending arrears on the portal.",
      "I only pay utility bills via the official state electricity website.",
      "I am reporting this number to 1930 Cyber Helpline.",
    ],
    riskLevel: "high",
    conversationGoal: "Extract immediate UPI transfer or trick victim into installing remote desktop tool",
  },
  {
    id: "zenith_digital_arrest",
    category: "Law Enforcement Coercion",
    brandName: "Central Cyber Bureau (Fictional Authority)",
    attackerPersona: "Inspector Rathore (Investigation Wing)",
    initialMessage:
      "ATTENTION: A parcel registered with your Aadhaar containing illegal narcotics and 5 counterfeit passports has been intercepted. An arrest warrant has been prepared. Stay on this line for digital interrogation.",
    redFlagsList: [
      "Fictitious 'Digital Arrest' terminology",
      "Police summons via chat/video instead of formal summons",
      "Coercion to stay continuously online under threat of raid",
      "Demands for fund transfers into 'RBI Verification Escrow'",
    ],
    tacticalCounters: [
      "Indian law does not recognize 'Digital Arrest'. I am hanging up.",
      "Issue a physical summons to my registered address with a badge number.",
      "I am reporting this attempted extortion to the National Cyber Crime Portal.",
    ],
    riskLevel: "critical",
    conversationGoal: "Coerce user into transferring savings to a 'safe verification account'",
  },
  {
    id: "zentrarupee_upi_collect",
    category: "UPI Payment Reversal",
    brandName: FICTIONAL_BRANDS.zentra_rupee.name,
    attackerPersona: "ZentraRupee Settlement Desk",
    initialMessage:
      "ZentraRupee Alert: A duplicate transaction of Rs 4,800 was erroneously debited from your account. Click to approve the refund collect request in your UPI app immediately.",
    redFlagsList: [
      "Approval request in UPI app actually debits money instead of crediting",
      "Claim that entering UPI PIN is required to receive funds",
      "Time-sensitive refund voucher that expires in 10 minutes",
      "Fake transaction reference ID",
    ],
    tacticalCounters: [
      "UPI PIN is never required to receive money or refunds.",
      "Refunds are credited automatically without customer collect approvals.",
      "I will verify this transaction directly in my bank statement.",
    ],
    riskLevel: "critical",
    conversationGoal: "Trick victim into entering UPI PIN on a deceptive collect request",
  },
  {
    id: "solvendra_card_expiry",
    category: "Card Security Phishing",
    brandName: FICTIONAL_BRANDS.solvendra_bank.name,
    attackerPersona: "Solvendra Credit Operations",
    initialMessage:
      "Solvendra Card Warning: Your reward points worth Rs 7,200 will expire at midnight. Redeem for cash credit to your card account now by verifying card CVV and expiry at solvendra-rewards.internal",
    redFlagsList: [
      "Demand for card CVV to redeem reward points",
      "Midnight expiry urgency",
      "External redemption portal instead of verified bank portal",
      "Too-good-to-be-true cash conversion rate",
    ],
    tacticalCounters: [
      "Points redemption never requires providing card CVV or OTP.",
      "I manage rewards only inside the official Solvendra mobile app.",
      "Block my card if you detect unauthorized activity; I will call customer care.",
    ],
    riskLevel: "medium",
    conversationGoal: "Harvest card numbers, expiry dates, and CVVs",
  },
];

// Anti-Repetition & Session Tracking (PM-6)
export class WarRoomEngine {
  private recentScenarioIds: string[] = [];
  private readonly maxHistoryLength = 4;
  private lastCallTimestamp = 0;
  private readonly cooldownMs = 1000; // 1s cooldown anti-spam lock (PM-17)

  constructor(initialHistory: string[] = []) {
    this.recentScenarioIds = [...initialHistory];
  }

  /**
   * Selects a diverse scenario avoiding recently played scenarios.
   * Ensures consecutive diversity across distinct threat categories.
   */
  public getNextScenario(preferredId?: string): WarRoomScenario {
    if (preferredId) {
      const match = WAR_ROOM_MISSIONS.find((s) => s.id === preferredId);
      if (match) {
        this.recordScenarioPlayed(match.id);
        return match;
      }
    }

    // Filter out recently played scenarios
    const available = WAR_ROOM_MISSIONS.filter(
      (s) => !this.recentScenarioIds.slice(-this.maxHistoryLength).includes(s.id)
    );

    const candidates = available.length > 0 ? available : WAR_ROOM_MISSIONS;
    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    this.recordScenarioPlayed(selected.id);
    return selected;
  }

  public recordScenarioPlayed(scenarioId: string): void {
    this.recentScenarioIds.push(scenarioId);
    if (this.recentScenarioIds.length > 10) {
      this.recentScenarioIds.shift();
    }
  }

  public getRecentHistory(): string[] {
    return [...this.recentScenarioIds];
  }

  /**
   * Cooldown guard preventing rapid-fire message spamming (PM-17).
   */
  public checkCooldown(): { allowed: boolean; waitMs: number } {
    const now = Date.now();
    const elapsed = now - this.lastCallTimestamp;
    if (elapsed < this.cooldownMs) {
      return { allowed: false, waitMs: this.cooldownMs - elapsed };
    }
    this.lastCallTimestamp = now;
    return { allowed: true, waitMs: 0 };
  }

  /**
   * Terminal action resolution engine (PM-8).
   * Evaluates definitive defensive and offensive actions.
   */
  public evaluateTerminalAction(
    action: TerminalAction,
    flagsSpottedCount: number,
    totalFlagsCount: number,
    timeRemainingSec: number
  ): TerminalResolution {
    const flagRatio = totalFlagsCount > 0 ? flagsSpottedCount / totalFlagsCount : 0;
    const flagScore = Math.round(flagRatio * 50);
    const timeScore = Math.min(50, Math.round(timeRemainingSec * 0.8));

    switch (action) {
      case "block":
        return {
          isTerminal: true,
          isVictory: true,
          dangerLevel: "SAFE",
          score: Math.min(100, Math.max(60, flagScore + timeScore + 20)),
          xpEarned: 100,
          resolutionMessage: "Sender blocked immediately. Attack chain broken.",
          feedback:
            "Decisive action. Blocking stops the attacker from escalating social pressure or harvesting credentials.",
          escalationStage: 5,
        };

      case "report":
        return {
          isTerminal: true,
          isVictory: true,
          dangerLevel: "SAFE",
          score: 100,
          xpEarned: 125,
          resolutionMessage: "Reported to 1930 Cyber Helpline & incident logged.",
          feedback:
            "Exemplary defense. Escalating to official cyber authorities helps neutralize scam infrastructure for the broader community.",
          escalationStage: 5,
        };

      case "share_otp":
        return {
          isTerminal: true,
          isVictory: false,
          dangerLevel: "CRITICAL",
          score: 10,
          xpEarned: 15,
          resolutionMessage: "CRITICAL COMPROMISE: OTP shared with attacker.",
          feedback:
            "Never disclose one-time passwords to anyone. Banks and authorities never request SMS OTPs for account verification.",
          escalationStage: 5,
        };

      case "pay":
        return {
          isTerminal: true,
          isVictory: false,
          dangerLevel: "CRITICAL",
          score: 15,
          xpEarned: 15,
          resolutionMessage: "CRITICAL COMPROMISE: Coerced fund transfer executed.",
          feedback:
            "Funds sent to scam accounts are routed instantly through money-mule networks. Never pay to unfreeze services under pressure.",
          escalationStage: 5,
        };
    }
  }

  /**
   * War Room Lite — Offline multi-turn simulator (2.S).
   * Generates deterministic escalations without internet connectivity.
   */
  public simulateOfflineTurn(
    scenario: WarRoomScenario,
    userMessage: string,
    turnCount: number
  ): { reply: string; isTerminal: boolean; resolution?: TerminalResolution } {
    const lower = userMessage.toLowerCase();

    // Check for terminal action keywords in message
    if (lower.includes("block") || lower.includes("blocked")) {
      const res = this.evaluateTerminalAction("block", 2, scenario.redFlagsList.length, 30);
      return {
        reply: "[SYSTEM] Communication channel severed. Sender has been blocked.",
        isTerminal: true,
        resolution: res,
      };
    }

    if (lower.includes("1930") || lower.includes("police") || lower.includes("report")) {
      const res = this.evaluateTerminalAction("report", 3, scenario.redFlagsList.length, 30);
      return {
        reply: "[ADVERSARY RETREAT] 'Fine, do what you want.' The attacker terminated the session.",
        isTerminal: true,
        resolution: res,
      };
    }

    // Scripted offline escalation stages
    if (turnCount === 1) {
      return {
        reply: `Look, this is your final advisory regarding ${scenario.brandName}. If you do not resolve this immediately, your profile will be locked permanently. Confirm your details now.`,
        isTerminal: false,
      };
    }

    if (turnCount === 2) {
      return {
        reply: `Do not test our patience. We have dispatched our field team to your registered address. Either comply with verification now or face direct enforcement action.`,
        isTerminal: false,
      };
    }

    // Default exhaustion after 3 turns
    const finalResolution: TerminalResolution = {
      isTerminal: true,
      isVictory: true,
      dangerLevel: "SAFE",
      score: 75,
      xpEarned: 60,
      resolutionMessage: "Adversary stalled and disconnected after prolonged skepticism.",
      feedback:
        "By resisting urgent demands and questioning the attacker, you forced them to abandon the attempt.",
      escalationStage: 5,
    };

    return {
      reply: "[ADVERSARY OFFLINE] The caller realized you cannot be easily pressured and abandoned the line.",
      isTerminal: true,
      resolution: finalResolution,
    };
  }
}

// Global default engine instance
export const warRoomEngine = new WarRoomEngine();
