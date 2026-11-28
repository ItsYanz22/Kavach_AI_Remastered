/**
 * Kavach AI Remastered - Security Learning Curriculum & Lessons
 * PM-14 Port: Module catalogue metadata ported from backend SQLite seed (`seed_db.py#L22-L68`).
 *
 * 5 Core Security Categories:
 *  1. Financial Impersonation & Banking KYC
 *  2. Utility Disconnection Extortion
 *  3. Digital Arrest & Legal Coercion
 *  4. Employment & Investment Ponzi Schemes
 *  5. Lottery & Fake Reward Claims
 *
 * Zero network dependencies: Static bundled curriculum for instant offline access.
 */

import { QuizQuestion } from "@/ai/types";

export interface LessonModule {
  id: string;
  category: string;
  title: string;
  summary: string;
  estimatedTime: string;
  xpReward: number;
  keyTactics: string[];
  recommendedDefense: string;
  detailedContent: string;
  offlineQuestions: QuizQuestion[];
}

export const LESSON_MODULES: LessonModule[] = [
  {
    id: "kyc_banking",
    category: "Financial Security",
    title: "Bank KYC & Account Freeze Traps",
    summary:
      "Adversaries impersonate bank risk units threatening imminent account freezing unless an unverified KYC link is clicked.",
    estimatedTime: "4 mins",
    xpReward: 50,
    keyTactics: [
      "Artificial 2-hour deadline to induce panic",
      "Lookalike domains using typosquats or hyphenation",
      "Phishing form harvesting NetBanking credentials and OTP",
      "Spoofed SMS sender header",
    ],
    recommendedDefense:
      "Never click links sent via SMS. Open your bank's verified mobile app directly or call the official customer care number on the back of your card.",
    detailedContent: `
### Threat Vector Mechanics
Scammers weaponize banking regulations (such as periodic Know Your Customer updates) to create artificial urgency. Victims receive an SMS or WhatsApp notification claiming that their account has been temporarily blocked or will be deactivated within hours.

The message invariably includes an urgent link pointing to an external credential-harvesting portal. Once the victim lands on the spoofed page, they are prompted to enter their login ID, password, date of birth, and the SMS OTP.

### Key Psychological Vector: Urgency & Panic
By stating that funds will become inaccessible or that legal penalties apply, attackers short-circuit logical skepticism. They count on victims acting immediately from mobile devices without scrutinizing domain names.

### Rules of Engagement
1. Banks in India never mandate KYC completion via external third-party links sent over SMS.
2. An unverified SMS sender code (e.g. standard 10-digit mobile number) claiming to be a bank is an immediate red flag.
3. If an account requires re-KYC, visit the nearest branch or use the bank's official banking application.
    `,
    offlineQuestions: [
      {
        id: "q_kyc_1",
        question: "You receive an SMS: 'A/C blocked! Update KYC in 2 hrs or account terminated. Click hxxp://bank-kyc.in'. What is the safest response?",
        options: [
          "Click the link immediately to prevent account closure",
          "Forward the OTP to the sender to verify your identity",
          "Ignore the link and check your account status via your official bank mobile app",
          "Reply with your account number to confirm if it is legitimate",
        ],
        correctIndex: 2,
        explanation: "Banks never send urgent KYC deactivation links over SMS. Always verify account status directly in your official banking app.",
      },
      {
        id: "q_kyc_2",
        question: "Why do scammers specify short deadlines like 'within 2 hours'?",
        options: [
          "To align with banking working hours",
          "To induce panic so you act before verifying authenticity",
          "Because regulatory servers reset every two hours",
          "To save network bandwidth on their servers",
        ],
        correctIndex: 1,
        explanation: "Artificial time pressure is a core social engineering tactic designed to short-circuit rational verification.",
      },
    ],
  },
  {
    id: "utility_power",
    category: "Infrastructure Threats",
    title: "Electricity & Utility Disconnection Threats",
    summary:
      "Attackers claim electricity will be disconnected tonight due to an unpaid bill, directing victims to call an unverified officer number.",
    estimatedTime: "3 mins",
    xpReward: 50,
    keyTactics: [
      "Late-night disconnection deadline (typically 9:30 PM)",
      "Unverified personal 10-digit mobile number provided as 'officer'",
      "Installation of remote access apps (AnyDesk, TeamViewer)",
      "Small token payment request to capture card CVV",
    ],
    recommendedDefense:
      "Power boards never send SMS from personal numbers or demand remote desktop installation. Check your power bill via official state electricity portals.",
    detailedContent: `
### Threat Vector Mechanics
Victims receive an SMS formatted to look like a state electricity board advisory: 'Dear Consumer, Your electricity power will be disconnected tonight at 9:30 PM from the electricity office because your previous month bill was not updated. Please immediately contact our electricity officer.'

When the consumer calls the provided number, the fraudulent 'officer' offers to reconcile the system. They request the consumer install a remote management tool (e.g., AnyDesk, QuickSupport) to 'assist' with a nominal payment of Rs. 10. Once remote access is granted, the attacker captures NetBanking credentials or OTPs.

### Rules of Engagement
1. Official DISCOM notices contain consumer CA numbers and are delivered through registered channels with official headers.
2. Electricity boards never instruct consumers to install remote-desktop software.
3. Verify bill clearance directly through your registered utility bill payment app (e.g., BBPS portal).
    `,
    offlineQuestions: [
      {
        id: "q_util_1",
        question: "An SMS says electricity will be cut off at 9:30 PM unless you call an officer at a 10-digit mobile number. What should you do?",
        options: [
          "Call the officer number and follow instructions to install AnyDesk",
          "Pay Rs. 10 through the link they text you to prove identity",
          "Verify your bill status directly on your official state electricity portal",
          "Turn off all appliances immediately",
        ],
        correctIndex: 2,
        explanation: "Utility providers never instruct consumers to call personal numbers or install remote-access apps. Always verify on official billing portals.",
      },
    ],
  },
  {
    id: "digital_arrest",
    category: "Extortion Tactics",
    title: "Digital Arrest & Parcel Coercion",
    summary:
      "Callers impersonate police, customs, or federal agencies alleging illegal contraband was intercepted in a parcel registered under your name.",
    estimatedTime: "5 mins",
    xpReward: 75,
    keyTactics: [
      "Video call from fake police station setup with forged uniforms",
      "Fabricated arrest warrants and legal gag orders",
      "Demand for secret fund verification into 'RBI safe accounts'",
      "Coercion to stay on continuous Skype/WhatsApp video call",
    ],
    recommendedDefense:
      "No law enforcement agency in India conducts arrests, interrogations, or financial verification over video call. Immediately terminate the call and dial 1930.",
    detailedContent: `
### Threat Vector Mechanics
'Digital Arrest' is an extortion scheme where perpetrators pose as law enforcement officers (CBI, ED, Cyber Crime, Customs). They inform the victim that a package containing contraband, fake passports, or narcotics was seized at an airport, and that the victim's Aadhaar was used to send it.

The victim is transitioned to a video call where an impostor in uniform sits before a backdrop resembling a police station. They present forged supreme court arrest warrants and claim the victim is under 'digital arrest'. To avoid public humiliation and immediate incarceration, the victim is coerced into transferring their savings to a 'verification escrow account' belonging to the scam syndicate.

### Rules of Engagement
1. Indian law does not recognize 'Digital Arrest'. Arrests cannot be carried out via video call.
2. Police and investigative agencies never demand transfer of funds for verification.
3. If threatened, disconnect the call immediately, do not pay, and report the incident to the National Cyber Crime Portal (1930 or cybercrime.gov.in).
    `,
    offlineQuestions: [
      {
        id: "q_arrest_1",
        question: "A caller in a police uniform on Skype says you are under 'Digital Arrest' for a parcel and must transfer funds to clear your name. What is true?",
        options: [
          "You must transfer the money immediately to avoid going to jail",
          "'Digital Arrest' does not legally exist in India; police never request fund transfers over video call",
          "You should stay on the video call until they give you a clearance receipt",
          "Customs officers have legal authority to hold online courts",
        ],
        correctIndex: 1,
        explanation: "Digital arrest is a complete fabrication. No law enforcement agency conducts court proceedings or requests money via video call.",
      },
    ],
  },
  {
    id: "job_investment_ponzi",
    category: "Employment & Financial Fraud",
    title: "Remote Task & Investment Ponzi Traps",
    summary:
      "Victims are promised high daily returns for simple online tasks (rating videos, liking posts) before being coerced into large crypto/VIP deposits.",
    estimatedTime: "4 mins",
    xpReward: 50,
    keyTactics: [
      "Unsolicited job offer on WhatsApp/Telegram with unrealistic pay",
      "Small initial payout (Rs. 150-500) to build false trust",
      "Transition to Telegram VIP group with fake member screenshots",
      "Demand for large deposits to 'unlock' earned balances",
    ],
    recommendedDefense:
      "Legitimate employers never demand payment or deposits from employees to work or withdraw salary. Never send money to unlock tasks.",
    detailedContent: `
### Threat Vector Mechanics
The scam starts with an unsolicited message offering flexible work-from-home employment: 'Earn Rs. 3,000 to 5,000 daily by simply subscribing to YouTube channels or reviewing hotels.'

Phase 1 (The Hook): The victim completes trivial tasks and receives a real payout (Rs. 200–500) to their UPI account.
Phase 2 (The Escalation): The victim is added to a Telegram group filled with accomplices sharing fake high-return screenshots. They are offered 'crypto tasks' or 'prepaid merchant tasks' requiring an initial deposit of Rs. 5,000 to earn Rs. 8,000.
Phase 3 (The Trap): Once large sums are deposited, the platform freezes withdrawals, claiming tax requirements or system errors requiring even larger deposits until the victim exhausts their savings.

### Rules of Engagement
1. Never pay money to receive salary or commissions.
2. Unsolicited Telegram task invitations are almost universally fraudulent.
3. High returns with zero risk or skill requirements violate fundamental economic reality.
    `,
    offlineQuestions: [
      {
        id: "q_job_1",
        question: "You earn Rs. 300 for reviewing hotels, but are then asked to deposit Rs. 5,000 into a crypto wallet to unlock VIP commission. What should you do?",
        options: [
          "Deposit Rs. 5,000 since the first Rs. 300 was successfully paid",
          "Borrow money from a friend to invest in the VIP tier",
          "Stop immediately and report the group; legitimate jobs never require upfront deposits",
          "Ask for a written contract before transferring the money",
        ],
        correctIndex: 2,
        explanation: "Paying small initial commissions is a classic hook. Genuine employers never ask employees for deposits to unlock work or earnings.",
      },
    ],
  },
  {
    id: "lottery_rewards",
    category: "Consumer Rewards Fraud",
    title: "Lottery & Fake Reward Claim Scams",
    summary:
      "Messages claim you won a mega lottery or luxury car from a reputable brand, requiring processing fees or GST before disbursement.",
    estimatedTime: "3 mins",
    xpReward: 50,
    keyTactics: [
      "Claim of winning a contest you never entered",
      "Use of branded letters with official logos and stamps",
      "Demand for advance 'GST', 'customs fee', or 'handling charges'",
      "Pressure to pay via immediate UPI without speaking to family",
    ],
    recommendedDefense:
      "You cannot win a lottery you never entered. Legitimate prizes never require advance payment of tax or fees to the sender.",
    detailedContent: `
### Threat Vector Mechanics
Scammers distribute letters or WhatsApp messages featuring official-looking emblems claiming the recipient has been selected as the lucky winner of a luxury vehicle or cash prize (e.g. Rs. 25,00,000).

To claim the prize, the winner is instructed to contact an assigned 'Prize Officer' and deposit a processing fee or GST registration charge. If paid, subsequent demands are made for 'conversion charges' and 'stamp duty' until the victim realizes no prize exists.

### Rules of Engagement
1. If you did not purchase a ticket or register for a contest, you cannot win it.
2. Genuine prize sponsors deduct applicable taxes at source (TDS) rather than asking winners to send upfront payments.
3. Never pay fees to claim prize money.
    `,
    offlineQuestions: [
      {
        id: "q_lottery_1",
        question: "You receive a message saying you won a 25 Lakh lottery from a car brand, but must pay Rs. 15,000 in GST first. Is this legitimate?",
        options: [
          "Yes, GST is mandatory by law so you should pay it quickly",
          "No, you cannot win a contest you never entered, and taxes are never paid via personal UPI transfers",
          "Yes, as long as the document has an official-looking stamp",
          "Only if you call the number and they confirm it",
        ],
        correctIndex: 1,
        explanation: "Lottery scams rely on greed and manufactured joy. Legitimate prizes never require upfront transfers to personal accounts.",
      },
    ],
  },
];
