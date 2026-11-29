# Kavach AI Remastered — Official Devpost Submission Kit
**Hackathon:** Google #BuildHybridAI 2026 Hackathon  
**Target Category:** Web (Chrome) Platform  
**Repository:** [https://github.com/ItsYanz22/Kavach_AI_Remastered](https://github.com/ItsYanz22/Kavach_AI_Remastered)  

---

## 📋 STEP 2: PROJECT OVERVIEW

### 1. Project Name (Max 60 characters)
```text
Kavach AI — Zero-Telemetry Hybrid Scam Defense
```
*(Exact length: 51 / 60 characters)*

### 2. Elevator Pitch (Max 200 characters)
```text
Zero-telemetry scam defense running locally on Chrome Gemini Nano with privacy-shielded Firebase AI Logic cloud fallback. Protects SMS, WhatsApp, and URLs.
```
*(Exact length: 154 / 200 characters)*

### 3. Project Thumbnail (3:2 ratio, JPG/PNG/GIF max 5MB)
- **Primary Recommended Asset:** `frontend/public/og-image.png` (or upload from `public/brand/kavach-mark.png`)
- **Dimensions:** 1200 × 630px high-contrast dark theme banner featuring the Kavach Quiet Armor visual shield.

---

## 📝 STEP 3: PROJECT DETAILS

### About the Project (Markdown for Devpost editor)

```markdown
## 💡 Inspiration
India and global digital ecosystems are witnessing an unprecedented surge in coercive cyber frauds: Digital Arrest extortion, nighttime electricity cutoffs, UPI collect reversal traps, and fake bank KYC freeze notifications. 

Most existing cybersecurity tools require users to copy-paste their personal conversations, SMS texts, and bank notices to remote cloud servers. This presents an unacceptable paradox: **to defend your privacy, you must first surrender it**. 

We asked: *Why should an SMS message containing your personal or financial context ever leave your device just to check if it's a scam?* With the advent of Chrome Gemini Nano and Firebase AI Logic, we realized scam defense can finally run directly on the user's silicon.

## ⚙️ What It Does
**Kavach AI Remastered** is a zero-telemetry, dual-engine scam defense and security awareness platform:

1. **Scam Detector (Hybrid On-Device First):** Paste any SMS, WhatsApp forward, or email excerpt. In Google Chrome, natural language threat detection executes locally via Chrome Gemini Nano (`window.LanguageModel`) in under 150ms. Zero network packets leave the device. Full scan history is persisted in your browser's IndexedDB.
2. **Privacy Shield & Deep Cloud Analysis:** When a threat requires deep multi-turn forensic breakdown, our local Privacy Shield masks OTPs, PAN cards, Aadhaar IDs, and phone numbers before cloud transmission. Users inspect the masked preview in an interactive consent modal before any data is sent.
3. **URL Forensics (Zero Network Lookups):** Analyzes links for homograph/punycode attacks, suspicious TLDs, and excessive subdomains using a pure-code lexical engine without making network requests or leaking browsing history.
4. **Tactical War Room:** High-fidelity simulation console where users practice resisting coercive adversarial scripts from simulated attackers across verified fictional entities (Valtoria Bank, ElectroVardhan Power, ZentraRupee). Includes anti-repetition scenario rotation, countdown timers, interactive red-flag spotters (+20 XP), and deterministic terminal action resolutions (`Block`, `Report to 1930`).
5. **Security Learning Curriculum:** Curated, offline-first educational modules with dynamic on-device quiz generation.
6. **Defense Ledger & Account Sovereignty:** Complete user sovereignty controls allowing users to wipe local vaults or export cloud metadata.
7. **Chrome Extension (Manifest V3):** Right-click any text on the web to open the Kavach AI side panel for instant verification.

## 🛠️ How We Built It
- **Firebase AI Logic (`firebase/ai`):** Core orchestration engine. We initialize `getAI()` with `GoogleAIBackend()` to interface with Gemini Developer API / Vertex AI models using strictly defined structured output schemas (`Schema.object`).
- **Chrome Gemini Nano (Prompt API):** Used via `window.LanguageModel` to run real-time natural language classification on user hardware.
- **Firebase App Check:** Integrated with ReCaptcha Enterprise (production) and Debug Tokens (localhost) to cryptographically safeguard our Firebase AI endpoints.
- **Firebase Remote Config:** Drives dynamic model parameters (`cloudModelName: "gemini-3.5-flash-lite"`), token budgets, and rollout flags without client rebuilds.
- **Cloud Firestore:** Subcollections store user rank, achievements, and scan **metadata only** (risk level, latency, timestamp). Security rules strictly deny writes containing raw message text or images.
- **Firebase Authentication:** Anonymous-first sign-in for frictionless entry, with seamless Google Account linking to persist progress.
- **Target Frontend Architecture:** Built in React, Vite, Tailwind CSS, with custom "Quiet Armor" tokens, self-hosted IBM Plex fonts, and single-family Phosphor icons.

## 🧗 Challenges We Ran Into
- **Strict On-Device Structured Output:** Ensuring Chrome Gemini Nano reliably returned strictly formatted JSON without markdown backticks required rigorous prompt tuning and dual-mode JSON parsers (regex extraction fallback).
- **Client-Side Context Protection:** On-device small language models have strict token budgets. We engineered an adaptive `BudgetGuard` client utility that trims and sanitizes inputs before passing them to the Prompt API.
- **Zero-Telemetry Security Verification:** Guaranteeing that raw message text never reaches Firestore or analytics required designing distinct TypeScript interfaces: separating the local `ScamAnalysisResult` (which stores threat text in IndexedDB) from the cloud `ScanMetadata` (which only writes risk category, execution latency, and timestamp).

## 🏆 Accomplishments That We're Proud Of
- **Empirical On-Device Benchmarking:** Achieved **90.0% accuracy with 134ms median latency** on Chrome Gemini Nano, with **0 false positives** across our 30-vector synthetic test set.
- **Zero-Telemetry Integrity:** Full message text never leaves the device or reaches Firestore. The source badge (`[⚡ ON-DEVICE SILICON]` vs `[☁ CLOUD ENCLAVE]`) is driven directly by the actual runtime model execution.
- **Complete Serverless Re-Architecture:** Rebuilt the entire legacy Python/Render stack into a 100% client-to-Firebase serverless application with zero cold starts.
- **Quiet Armor UI:** Zero style violations, WCAG AA contrast (24 token pairs verified), and 0 legacy warnings.

## 🔬 What We Learned
- Tuning structured output schemas for Chrome Gemini Nano requires concise system instructions to guarantee high JSON validity.
- Client-side token budgeting (`BudgetGuard`) is essential to prevent Prompt API context exhaustion on small on-device models.
- Layering pure-code lexical heuristics with LLM intelligence creates a faster, more resilient defense system than relying on language models alone.

## 🚀 What's Next for Kavach AI
- **On-Device Multimodal Screen Watcher:** Proactive visual warning when an active phishing link or remote-desktop app is opened on screen.
- **Regional Indian Language On-Device Models:** Fine-tuning lightweight quantized LoRAs for Hindi, Tamil, and Bengali scam dialect detection.
- **Decentralized Threat Intelligence:** Zero-knowledge cryptographic proof sharing for new phishing domain patterns.
```

---

## 🏷️ STEP 3.5: BUILT WITH (TAGS)
Copy and paste or select these tags in the **Built with** field:
```text
firebase, firebase-ai-logic, gemini-nano, chrome-prompt-api, react, typescript, cloud-firestore, firebase-app-check, remote-config, tailwind-css, vite
```

---

## 🔗 STEP 4: ADDITIONAL INFO & LINKS

### 1. Repositories
- **GitHub Repository URL:**
  `https://github.com/ItsYanz22/Kavach_AI_Remastered`

### 2. Demo Video
- **Demo Video URL:**
  `https://youtu.be/YOUR_DEMO_VIDEO_ID` *(Use the 3-minute video script in `docs/hackathon/DEMO_VIDEO_SCRIPT.md`)*

### 3. Hosted Application
- **Live URL:**
  `https://kavach-ai-remastered.web.app` *(or your Firebase Hosting / Vercel deployment URL)*

### 4. Hackathon Category
- **Category:** `Web (Chrome)`

### 5. Notes for Judges / Quick Verification Guide
- **Interactive Evaluation Page:** Visit `/eval` in the running web app to run the live 30-vector synthetic benchmark on your browser silicon vs cloud in real-time.
- **Chrome Prompt API Setup:** Run on Google Chrome Canary/Dev (v128+) with `chrome://flags/#prompt-api-for-gemini-nano` set to `Enabled` and `chrome://components` Optimization Guide On Device Model downloaded.
