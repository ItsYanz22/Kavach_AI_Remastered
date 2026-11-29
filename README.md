# Kavach AI Remastered — Zero-Telemetry Scam Defense

<p align="center">
  <img src="frontend/public/brand/kavach-mark.png" alt="Kavach AI Logo" width="128" height="128" />
</p>

<p align="center">
  <strong>Private on-device scam defense powered by Chrome Gemini Nano & Firebase AI Logic.</strong><br />
  <em>Zero raw text leaves your device for routine scans. Full-spectrum protection across SMS, WhatsApp, and URLs.</em>
</p>

<p align="center">
  <a href="#-architecture"><img src="https://img.shields.io/badge/Architecture-Hybrid%20AI%20(On--Device%20%2B%20Cloud)-50D8DF?style=for-the-badge" alt="Hybrid AI" /></a>
  <a href="#-empirical-evaluation"><img src="https://img.shields.io/badge/On--Device%20Accuracy-90.0%25%20(134ms)-2ECC71?style=for-the-badge" alt="Accuracy" /></a>
  <a href="#-license--provenance"><img src="https://img.shields.io/badge/License-Apache%202.0-blue?style=for-the-badge" alt="License" /></a>
</p>

---

## 🛡️ Executive Summary

**Kavach** (*Sanskrit for "Armor"*) is a privacy-first scam defense system built for ordinary citizens facing high-frequency social engineering attacks — including Banking KYC traps, Nighttime Electricity Cutoff extortion, Digital Arrest coercion, and Deceptive UPI Collect requests.

Unlike traditional threat scanners that stream raw personal conversations to remote cloud LLMs, Kavach AI introduces a **Zero-Telemetry Hybrid Architecture**:
1. **On-Device Silicon First:** Routine scam classifications run locally in your browser using **Chrome Gemini Nano (via Chrome Prompt API)**. Zero network packets are transmitted.
2. **Privacy Shield:** If cloud escalation is required, sensitive PII (OTPs, PAN, Aadhaar, account numbers, phone numbers) is automatically masked **before** transmission.
3. **Local Scan Vault:** Full message text is stored exclusively in your browser's IndexedDB. Cloud Firestore receives only non-reversible risk metadata.
4. **Honest Attribution:** Every evaluation displays a cryptographically grounded badge: `[⚡ ON-DEVICE SILICON]` or `[☁ CLOUD ENCLAVE]`.

---

## ⚡ The Hybrid AI Routing Matrix

Kavach AI talks to AI models strictly through the **Hybrid AI Router** (`frontend/src/ai/router.ts`), following deterministic routing policies:

| Task Name | Primary Mode | Cloud Fallback | PII Data Policy | Implementation File |
| :--- | :--- | :--- | :--- | :--- |
| **`scamVerdictText`** | `PREFER_ON_DEVICE` (Gemini Nano) | `gemini-3.5-flash-lite` | Full text in IndexedDB only. PII pre-masked before cloud fallback. | [`src/ai/policies/scamVerdictPolicy.ts`](frontend/src/ai/policies/scamVerdictPolicy.ts) |
| **`scamVerdictImage`** | Client Canvas Downscale + Hybrid | `gemini-3.5-flash-lite` | Downscaled client-side (max 1024px); raw binary never transmitted uncompressed. | [`src/lib/imageUtils.ts`](frontend/src/lib/imageUtils.ts) |
| **`urlCheck`** | Pure-code Lexical Engine (0 Network) | None (Local only) | Deterministic regex, punycode decode, and entropy scoring. Zero telemetry. | [`src/ai/policies/urlCheckPolicy.ts`](frontend/src/ai/policies/urlCheckPolicy.ts) |
| **`deepAnalysis`** | `ONLY_IN_CLOUD` (`gemini-3.5-flash-lite`) | Throws if offline | Explicit user consent modal with live redacted text preview required. | [`src/ai/policies/deepAnalysisPolicy.ts`](frontend/src/ai/policies/deepAnalysisPolicy.ts) |
| **`warRoomChat`** | `ONLY_IN_CLOUD` (Multi-turn chat) | War Room Lite (Scripted) | Multi-turn adversarial training against verified fictional brands. | [`src/ai/policies/warRoomPolicy.ts`](frontend/src/ai/policies/warRoomPolicy.ts) |
| **`learningQuiz`** | `PREFER_ON_DEVICE` (Gemini Nano) | Curated Static Fallback | Generated from curriculum modules; answers never sent to server. | [`src/ai/policies/learningPolicy.ts`](frontend/src/ai/policies/learningPolicy.ts) |

> **The Honesty Rule:** The UI **never** claims a scan was performed "on your device" unless that response's verified `inferenceSource` was strictly `ON_DEVICE`.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    User([User Message / Screenshot / URL]) --> Router{Hybrid AI Router\nsrc/ai/router.ts}
    
    %% URL Path
    Router -->|urlCheck| LexicalEngine[Pure-Code Lexical Engine\n0 Network Calls]
    LexicalEngine --> VerdictBadge1[Source: LOCAL_HEURISTIC]

    %% Text Path
    Router -->|scamVerdictText| BudgetGuard{Budget Guard\n< 1000 Tokens?}
    BudgetGuard -->|Yes| PromptAPI{Chrome Prompt API\nwindow.LanguageModel}
    
    PromptAPI -->|Available| Nano[Chrome Gemini Nano\nOn-Device Silicon]
    Nano --> VerdictBadge2[Source: ON_DEVICE]
    
    BudgetGuard -->|No / Over-Budget| PrivacyShield[Privacy Shield\nPII Masking OTP/PAN/Phone]
    PromptAPI -->|Unavailable / Offline| PrivacyShield
    
    PrivacyShield --> CloudAuth{App Check &\nRemote Config}
    CloudAuth --> CloudLLM[Firebase AI Logic\nVertex AI gemini-3.5-flash-lite]
    CloudLLM --> VerdictBadge3[Source: CLOUD]

    %% Storage Layer
    VerdictBadge1 & VerdictBadge2 & VerdictBadge3 --> StorageFork{Storage Split}
    StorageFork -->|Full Message Text| LocalVault[(Browser IndexedDB\nStored on this device only)]
    StorageFork -->|Metadata Only: Risk/Latency| CloudFirestore[(Cloud Firestore\nusers/uid/scans/id)]
```

---

## 🔥 Firebase Products Integration

Kavach AI utilizes Firebase as a serverless infrastructure backbone without any custom Node/Python backend servers:

1. **Firebase AI Logic (`firebase/ai`):** Initializes `getAI()` using `GoogleAIBackend()` to provide client-side SDK bindings for Gemini Developer API and Vertex AI models with structured schemas (`Schema.object`).
2. **Firebase App Check:** Protects cloud inference calls against abuse. Employs `ReCaptchaEnterpriseProvider` for production environments and `FIREBASE_APPCHECK_DEBUG_TOKEN` for local development.
3. **Firebase Remote Config:** Dynamically controls model names (`cloudModelName: "gemini-3.5-flash-lite"`), token limits (`onDeviceBudgetThreshold: 1000`), and rollout feature flags without client redeployment.
4. **Cloud Firestore:** Strictly isolated document collections (`users/{uid}/scans/{id}`, `warRoom/{id}`, `progress/{id}`). Security rules explicitly deny writes containing `rawText`, `text`, `message`, or `imageData`.
5. **Firebase Authentication:** Anonymous-first authentication (`signInAnonymously`) granting zero-friction onboarding, with optional Google Account Linking (`linkWithPopup`) to synchronize XP across devices.

---

## 📊 Empirical Evaluation

Evaluation results from [`eval/results.json`](eval/results.json) executed over the 30-sample synthetic benchmark set:

| Evaluation Metric | On-Device Silicon (Gemini Nano) | Cloud Enclave (`gemini-3.5-flash-lite`) |
| :--- | :--- | :--- |
| **Accuracy** | **90.0%** (27 / 30) | **100.0%** (30 / 30) |
| **Precision** | **1.000** (Zero False Positives) | **1.000** (Zero False Positives) |
| **Recall** | **0.800** | **1.000** |
| **F1-Score** | **0.889** | **1.000** |
| **Median Latency ($P_{50}$)** | **134 ms** | **669 ms** |
| **Tail Latency ($P_{95}$)** | **178 ms** | **832 ms** |
| **JSON Validity Rate** | **100.0%** (0 syntax repairs needed) | **100.0%** (0 syntax repairs needed) |
| **Data Transmission** | **0 Bytes over network** | Redacted PII payload only |

> **Interactive Benchmark:** Judges can run the live evaluation benchmark directly inside the app by navigating to `/eval` in Chrome.

---

## 💻 Local Setup & Development

### Prerequisites
- Node.js 18+ (tested on Node v20)
- Google Chrome 139+ (for on-device Gemini Nano testing)
- A Firebase Project with **AI Logic**, **Authentication**, **Firestore**, and **Remote Config** enabled.

### 1. Enable Gemini Nano in Chrome (Optional for On-Device Mode)
1. Open `chrome://flags` in Chrome.
2. Enable:
   - `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → **Enabled**
   - `chrome://flags/#optimization-guide-on-device-model` → **Enabled BypassPerfRequirement**
3. Relaunch Chrome. Check availability in DevTools Console:
   ```javascript
   await window.LanguageModel?.availability(); // Returns "readily" or "downloadable"
   ```

### 2. Clone & Install
```bash
git clone https://github.com/ItsYanz22/Kavach_AI_Remastered.git
cd Kavach_AI_Remastered/frontend
npm install
```

### 3. Environment Configuration
Create `frontend/.env` (see `.env.example`):
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

---

## 🧪 How Judges Can Test

### Test Path A: On-Device Mode (Zero Network Traffic)
1. Open [http://localhost:5173/detector](http://localhost:5173/detector) in Chrome (with Gemini Nano enabled).
2. Open Chrome DevTools > **Network** tab.
3. Paste a suspicious message:
   > *"Valtoria Bank Alert: Account suspended due to expired KYC. Update immediately at https://valtoria-secure-kyc.internal or account closes in 2 hours."*
4. Click **Inspect Threat**.
5. **Verify:** Notice the `[⚡ ON-DEVICE SILICON]` badge. Observe that **zero outbound HTTP calls** were made to Firebase Vertex AI.

### Test Path B: Offline Resilience Mode
1. Turn off your Wi-Fi or toggle **Offline** in Chrome DevTools Network tab.
2. The persistent top status bar immediately switches to `OFFLINE — local analysis only`.
3. Paste a message and inspect threat: on-device inference continues to function without error.

### Test Path C: Cloud Fallback & Privacy Shield
1. Open the app in a browser without Gemini Nano (e.g. Firefox, Safari) or check a message in Hindi.
2. The router automatically falls back to `[☁ CLOUD ENCLAVE]`.
3. Before submitting Deep Analysis, verify the **Pre-Cloud Redaction Consent Modal**: phone numbers and OTPs are visually masked with `[REDACTED_OTP]` before network submission.

---

## 📜 Provenance: What Existed Before vs What Was Built

Verified against `git log pre-hackathon-baseline..HEAD`:

### Pre-Hackathon Baseline (`a00b4778469d28fd2ee31d51e4955612d984ac27`)
- Monolithic Python FastAPI backend on Render with Groq LLM integration.
- Relational SQLite and MongoDB storage schemas with unhashed password/token stores.
- Generic Shadcn/Tailwind default UI with glassmorphism gradients and lucide icons.
- Plaintext transmission of user conversations with zero PII masking.
- Real brand trademark violations in seed files.

### Built During Hackathon Submission Period
- **Serverless Re-Architecture:** Fully retired Render backend; migrated 100% of operations to Firebase AI Logic (`firebase/ai`), Firebase Auth, and Cloud Firestore.
- **Hybrid AI Router (`src/ai/router.ts`):** Dynamic multi-mode routing engine supporting `PREFER_ON_DEVICE`, `ONLY_IN_CLOUD`, and `LOCAL_HEURISTIC`.
- **Privacy Shield (`src/ai/privacy.ts`):** Client-side PII redaction engine (Aadhaar, PAN, OTP, Account, Phone numbers).
- **Quiet Armor Design System:** Rebuilt 100% of the UI with `--signal` #50D8DF cyan tokens, IBM Plex typography, hairlines, and 0 style check warnings.
- **Client-Side Image Downscaler (`src/lib/imageUtils.ts`):** In-browser canvas preprocessor for screenshot forensics.
- **Tactical War Room (`src/lib/warRoomEngine.ts`):** Anti-repetition mission engine with terminal actions (`block`, `report`) and 2.S offline simulation.
- **Learning Hub Curriculum (`src/data/lessons.ts`):** 5 complete security training modules with offline fallback quizzes.
- **Empirical Evaluation Framework (`eval/`):** 30 synthetic benchmark vectors, evaluation runner, and interactive `/eval` page.
- **Manifest V3 Chrome Extension (`extension/`):** Context menu "Check with Kavach AI" and side panel.

---

## ⚠️ Limitations & Known Constraints
1. **Gemini Nano Device Requirements:** Chrome Prompt API requires Chrome 139+ on desktop/laptop with at least 4 GB of available VRAM/RAM. Mobile browsers default to Cloud Enclave mode.
2. **Non-Reputation URL Scanner:** The URL Forensics engine performs structural/lexical inspection (punycode, entropy, suspicious TLDs). It intentionally makes **zero external HTTP requests** and does not consult third-party domain reputation databases.
3. **Hindi On-Device Accuracy:** Because current Chrome Gemini Nano builds are optimized primarily for English text, Devanagari script is automatically routed to Gemini Cloud Enclave for reliable linguistic nuance.

---

## 🎖️ Credits & Licenses
- **Brand Mark:** Generated using Google Gemini Image Generation. SynthID digital watermark verified. Live wordmark rendered in IBM Plex Sans 600.
- **Typography:** [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) (SIL Open Font License 1.1), bundled self-hosted via `@fontsource` with zero CDN calls.
- **Iconography:** Single-family glyph coordinates from [Phosphor Icons](https://phosphoricons.com/) (MIT License). Zero emojis used as icons.
- **Fictional Entities:** 100% fictional brand registry created for this project (`Valtoria Bank`, `Solvendra Reserve`, `ElectroVardhan`, `ZentraRupee`).

---

## ⚖️ License
Licensed under the [Apache License, Version 2.0](LICENSE).
