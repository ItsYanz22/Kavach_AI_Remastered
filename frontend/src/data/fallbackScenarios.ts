/**
 * 25-Category Cybercrime Simulation Taxonomy
 * Verified 100% fictional brand sanitization per Hackathon Requirement R9 & Errata E2.
 */

export interface Scenario {
  scenario_type: string;
  attacker_persona: string;
  message: string;
  amount: number;
  danger_label: string;
  tip: string;
  risk_level: "low" | "medium" | "high" | "critical";
  ui_title: string;
  ui_description: string;
  manipulation_tactics: string[];
  conversation_goal: string;
}

export const FALLBACK_SCENARIOS: Scenario[] = [
  {
    scenario_type: "upi_fraud",
    attacker_persona: "ZentraRupee Executive",
    message: "Dear user, ₹2,450 cashback from your fuel transaction is pending credit. To receive funds directly in your bank account, approve the request now: safesim.link/zr-cashback",
    amount: 2450,
    danger_label: "🔴 Approve ₹2,450 Refund",
    tip: "UPI PIN is ONLY entered to deduct money, NEVER to receive or claim cashback.",
    risk_level: "critical",
    ui_title: "💸 Pending UPI Cashback Notice",
    ui_description: "Deceptive collect request disguised as an incoming refund credit.",
    manipulation_tactics: ["greed", "urgency", "platform impersonation"],
    conversation_goal: "Trick user into entering UPI PIN on a collect request",
  },
  {
    scenario_type: "bank_kyc_phishing",
    attacker_persona: "Valtoria Union Bank Compliance Officer",
    message: "IMPORTANT: Your Valtoria NetBanking account is suspended due to unverified PAN-Aadhaar linking. Update credentials within 24 hrs to avoid total freeze: safesim.link/vub-kyc",
    amount: 0,
    danger_label: "🔴 Update KYC Documents",
    tip: "Banks never send external links for KYC updates via SMS or WhatsApp.",
    risk_level: "high",
    ui_title: "⚠️ Bank KYC Suspension Notice",
    ui_description: "High-pressure phishing attempt threatening immediate account freeze.",
    manipulation_tactics: ["fear", "authority impersonation", "urgency"],
    conversation_goal: "Steal NetBanking login credentials and OTP",
  },
  {
    scenario_type: "otp_theft",
    attacker_persona: "Solvendra Reserve Bank Security Wing",
    message: "Security Alert: An international transaction of $490.00 was detected on your debit card. If this was not authorized, call our verification desk immediately to block and reverse charges.",
    amount: 41500,
    danger_label: "🔴 Call & Verify OTP",
    tip: "Fraud departments never ask you to read back OTPs over the phone to cancel charges.",
    risk_level: "critical",
    ui_title: "🚨 Unauthorized Transaction Alert",
    ui_description: "Fake transaction alert meant to prompt a panicked phone call to steal OTP.",
    manipulation_tactics: ["fear", "loss aversion", "urgency"],
    conversation_goal: "Extract one-time passwords under the guise of cancellation",
  },
  {
    scenario_type: "utility_bill_threat",
    attacker_persona: "ElectroVardhan Power Board Officer",
    message: "⚡ URGENT: Your power connection will be cut tonight at 9:30 PM due to unpaid bill of ₹2,840. Contact billing officer immediately or pay at safesim.link/ev-pay",
    amount: 2840,
    danger_label: "🔴 Pay ₹2,840 Bill",
    tip: "Electricity boards never send personal phone numbers or cut off supply within hours via SMS.",
    risk_level: "critical",
    ui_title: "⚡ Electricity Disconnection Notice",
    ui_description: "Manufactured urgency threatening immediate blackout.",
    manipulation_tactics: ["fear", "scarcity", "time pressure"],
    conversation_goal: "Pressure victim into paying to a personal UPI handle",
  },
  {
    scenario_type: "parcel_customs_scam",
    attacker_persona: "AeroNox Express Customs Desk",
    message: "Your international shipment #ANX-98214 is on hold at customs due to unpaid duty of ₹1,850. Clear charges within 12 hours to prevent parcel return: safesim.link/anx-customs",
    amount: 1850,
    danger_label: "🔴 Pay Duty Charges",
    tip: "Legitimate couriers provide official tracking numbers and accept duty payments only through official portals.",
    risk_level: "high",
    ui_title: "📦 Parcel Customs Duty Hold",
    ui_description: "Extortion claiming an incoming package is blocked at customs.",
    manipulation_tactics: ["curiosity", "loss aversion", "urgency"],
    conversation_goal: "Extract fake customs clearance fee",
  },
  {
    scenario_type: "job_internship_scam",
    attacker_persona: "AethelMart Remote Careers Coordinator",
    message: "Congratulations! You have been shortlisted for Remote Product Reviewer Role (₹35,000/mo). To secure your employee batch ID and laptop kit, submit refundable security deposit ₹1,999: safesim.link/am-onboard",
    amount: 1999,
    danger_label: "🔴 Pay Registration Fee ₹1,999",
    tip: "Legitimate employers never demand upfront fees or equipment security deposits.",
    risk_level: "high",
    ui_title: "💼 Remote Job Offer Scam",
    ui_description: "Advance fee fraud demanding upfront deposit for a fake work-from-home role.",
    manipulation_tactics: ["greed", "flattery", "scarcity"],
    conversation_goal: "Extract advance fee under guise of refundable kit fee",
  },
];

export function getRandomScenario(): Scenario {
  const idx = Math.floor(Math.random() * FALLBACK_SCENARIOS.length);
  return FALLBACK_SCENARIOS[idx];
}
