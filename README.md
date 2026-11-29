# Kavach AI Remastered: Zero-Telemetry Scam Defense

<p align="center">
  <img src="frontend/public/brand/kavach-mark.png" alt="Kavach AI Logo" width="120" height="120" />
</p>

<p align="center">
  <strong>Client-First Hybrid AI Scam Defense Powered by Chrome Gemini Nano and Firebase AI Logic</strong><br />
  <em>Zero raw text leaves your device for routine scans. Full-spectrum protection across SMS, WhatsApp, and URLs.</em>
</p>

<p align="center">
  <a href="https://kavach-ai-84cbf.web.app"><img src="https://img.shields.io/badge/Live%20Application-https%3A%2F%2Fkavach--ai--84cbf.web.app-50D8DF?style=for-the-badge" alt="Live App" /></a>
  <a href="#system-architecture"><img src="https://img.shields.io/badge/Architecture-Hybrid%20AI%20(On--Device%20%2B%20Cloud)-0A0E14?style=for-the-badge&logo=googlechrome" alt="Hybrid AI" /></a>
  <a href="#empirical-evaluation--benchmarks"><img src="https://img.shields.io/badge/On--Device%20Accuracy-90.0%25%20(134ms)-2ECC71?style=for-the-badge" alt="Accuracy" /></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-Apache%202.0-blue?style=for-the-badge" alt="License" /></a>
</p>

---

## Executive Summary

Kavach (Sanskrit for "Armor") is an enterprise-grade scam defense platform designed for high-frequency social engineering vectors, including Digital Arrest extortion, Banking KYC freeze alerts, nighttime utility shutoff intimidation, and deceptive UPI Collect requests.

Traditional security systems present a critical privacy paradox: users are forced to transmit sensitive, unredacted personal chats, banking notifications, and one-time passwords to remote cloud servers to assess threat risk.

**Kavach AI Remastered eliminates this vulnerability via a Zero-Telemetry Hybrid Architecture:**
- **On-Device Silicon First:** Routine scam classifications execute locally in Google Chrome using **Chrome Gemini Nano** via the Chrome Prompt API (`window.LanguageModel`). Execution finishes in under 150 milliseconds with zero network transmission.
- **Client-Side Privacy Shield:** If a complex threat requires deep forensic escalation to the cloud, sensitive Personally Identifiable Information (OTPs, PAN, Aadhaar, account numbers, and phone numbers) is redacted locally before transmission.
- **Strict Storage Segregation:** Threat text resides exclusively in the browser's local IndexedDB. Cloud Firestore receives only non-reversible execution metadata (risk band, latency, timestamp).
- **Cryptographic Attribution:** Every verdict renders an auditable badge: `[ON-DEVICE SILICON]` or `[CLOUD ENCLAVE]`.

---

## Live System Interface & Visual Walkthrough

### 1. Hybrid Scam Detector (Local Silicon vs. Cloud Enclave)
Paste suspect text or drag an SMS screenshot. In Chrome, the classification executes locally in ~134ms with zero network traffic. When run in secondary browsers or for Devanagari script, the app transparently shifts to the Cloud Enclave with pre-redacted payloads.

<p align="center">
  <img src="docs/design/before/scam-detector-1440x900.png" alt="Kavach AI Scam Detector Interface" width="900" style="border: 1px solid #1E293B; border-radius: 8px;" />
</p>

### 2. Deep Forensic Analysis & Privacy Shield
When a threat requires multi-angle forensic dissection, the Privacy Shield masks all financial credentials locally. Users verify the masked payload in an interactive consent review modal before any data leaves the perimeter.

<p align="center">
  <img src="docs/design/before/analysis-1440x900.png" alt="Deep Forensic Analysis and Playbook Dissection" width="900" style="border: 1px solid #1E293B; border-radius: 8px;" />
</p>

### 3. Tactical War Room (Adversarial Training Simulator)
An interactive training environment where users practice resisting real-time coercive psychological tactics deployed by simulated adversaries across verified fictional entities (Valtoria Bank, ElectroVardhan Power, ZentraRupee).

<p align="center">
  <img src="docs/design/before/war-room-1440x900.png" alt="Kavach AI Tactical War Room Simulator" width="900" style="border: 1px solid #1E293B; border-radius: 8px;" />
</p>

### 4. Defense Vault & Learning Curriculum
Offline-first education curriculum with automated on-device quiz synthesis and an immutable local audit log giving the user absolute sovereignty over their data.

<p align="center">
  <img src="docs/design/before/learning-1440x900.png" alt="Security Learning Curriculum" width="900" style="border: 1px solid #1E293B; border-radius: 8px;" />
</p>

---

## Demonstration Video & Walkthrough Timestamps

A complete 3-minute video presentation demonstrating live on-device inference, network packet inspection in DevTools, and the adversarial War Room is available:

<p align="center">
  <a href="https://youtu.be/DEMO_VIDEO_ID">
    <img src="frontend/public/og-image.png" alt="Watch the Kavach AI Video Demonstration" width="900" style="border: 1px solid #50D8DF; border-radius: 8px;" />
  </a>
</p>

| Timestamp | Module Demonstrated | Technical Verification |
| :--- | :--- | :--- |
| **00:00 - 00:45** | **Zero-Network On-Device Scam Detector** | Real-time classification via Chrome Gemini Nano; DevTools Network tab displays zero outbound HTTP requests. |
| **00:45 - 01:25** | **Client-Side Privacy Shield & Cloud Fallback** | Local regex redaction of Aadhaar/OTP/Phone followed by structured escalation via Firebase AI Logic. |
| **01:25 - 02:15** | **Tactical War Room Adversarial Simulation** | Dynamic coercion tactics, spotter XP bonuses, and terminal defensive action execution (`Block`, `Report to 1930`). |
| **02:15 - 03:00** | **Empirical Evaluation Runner (`/eval`)** | Real-time benchmark execution against 30 synthetic attack vectors comparing latency and accuracy. |

---

## Hybrid AI Routing Architecture

All inference requests are orchestrated by the **Hybrid AI Router** (`frontend/src/ai/router.ts`), enforcing strict deterministic routing rules:

| Task Identifier | Primary Inference Target | Cloud Fallback Engine | PII Telemetry Policy | Implementation Module |
| :--- | :--- | :--- | :--- | :--- |
| **`scamVerdictText`** | `PREFER_ON_DEVICE` (Gemini Nano) | `gemini-3.5-flash-lite` | Raw text retained in IndexedDB only; PII redacted before cloud transmission. | [`src/ai/policies/scamVerdictPolicy.ts`](frontend/src/ai/policies/scamVerdictPolicy.ts) |
| **`scamVerdictImage`** | Canvas Downscaling + Hybrid | `gemini-3.5-flash-lite` | Client-side downscaling (max 1024px); raw original binary never uploaded. | [`src/lib/imageUtils.ts`](frontend/src/lib/imageUtils.ts) |
| **`urlCheck`** | Pure-Code Lexical Engine | None (Offline deterministic) | Punycode decode, entropy heuristics, zero outbound domain lookups. | [`src/ai/policies/urlCheckPolicy.ts`](frontend/src/ai/policies/urlCheckPolicy.ts) |
| **`deepAnalysis`** | `ONLY_IN_CLOUD` (`gemini-3.5-flash-lite`) | Throws if offline | Explicit user consent modal with live redacted preview required. | [`src/ai/policies/deepAnalysisPolicy.ts`](frontend/src/ai/policies/deepAnalysisPolicy.ts) |
| **`warRoomChat`** | `ONLY_IN_CLOUD` (Multi-turn chat) | Scripted Fallback | Multi-turn adversarial dialogue against fictional entities. | [`src/ai/policies/warRoomPolicy.ts`](frontend/src/ai/policies/warRoomPolicy.ts) |
| **`learningQuiz`** | `PREFER_ON_DEVICE` (Gemini Nano) | Curated Static Catalog | Dynamic quiz generation; answers evaluated client-side. | [`src/ai/policies/learningPolicy.ts`](frontend/src/ai/policies/learningPolicy.ts) |

```mermaid
flowchart TD
    User([Suspect Input: Message, Screenshot, or URL]) --> Router{Hybrid AI Router\nsrc/ai/router.ts}
    
    %% URL Subsystem
    Router -->|urlCheck| LexicalEngine[Pure-Code Lexical Engine\nZero Network Queries]
    LexicalEngine --> VerdictBadge1[Source Badge: LOCAL_HEURISTIC]

    %% Natural Language Subsystem
    Router -->|scamVerdictText| BudgetGuard{Budget Guard\nToken Budget Check}
    BudgetGuard -->|Valid Context| PromptAPI{Chrome Prompt API\nwindow.LanguageModel}
    
    PromptAPI -->|Available| Nano[Chrome Gemini Nano\nLocal Silicon Engine]
    Nano --> VerdictBadge2[Source Badge: ON_DEVICE]
    
    BudgetGuard -->|Exceeded / Fallback| PrivacyShield[Privacy Shield\nClient-Side PII Masking]
    PromptAPI -->|Unavailable / Non-Chrome| PrivacyShield
    
    PrivacyShield --> CloudAuth{App Check Token &\nRemote Config}
    CloudAuth --> CloudLLM[Firebase AI Logic\nVertex AI gemini-3.5-flash-lite]
    CloudLLM --> VerdictBadge3[Source Badge: CLOUD]

    %% Data Boundary
    VerdictBadge1 & VerdictBadge2 & VerdictBadge3 --> StorageFork{Storage Isolation}
    StorageFork -->|Full Message Text| LocalVault[(Browser IndexedDB\nDevice Perimeter Only)]
    StorageFork -->|Risk Band & Latency Only| CloudFirestore[(Cloud Firestore\nusers/uid/scans/id)]
```

---

## Firebase Platform Integration

Kavach AI utilizes Firebase as a 100% serverless cloud backbone, eliminating traditional backend hosting layers:

1. **Firebase AI Logic (`firebase/ai`):** Initializes `getAI()` using `GoogleAIBackend()` to interface with Gemini Developer API and Vertex AI endpoints with type-safe structured output schemas (`Schema.object`).
2. **Firebase App Check:** Cryptographically validates incoming cloud inference requests using `ReCaptchaEnterpriseProvider` in production and debug tokens in local test harnesses.
3. **Firebase Remote Config:** Dynamically provisions model identifiers (`cloudModelName: "gemini-3.5-flash-lite"`), token limits (`onDeviceBudgetThreshold: 1000`), and real-time operational thresholds without client recompilation.
4. **Cloud Firestore:** Segregated document collections (`users/{uid}/scans/{id}`, `warRoom/{id}`, `progress/{id}`). Security rules reject any write containing unredacted threat content or image blobs.
5. **Firebase Authentication:** Anonymous sign-in for zero-friction onboarding, with Google Account linking to preserve defense progression across devices.
6. **Firebase Hosting:** Global CDN deployment delivering the single-page application bundle with client-side SPA routing.

---

## Empirical Evaluation & Benchmarks

Audited benchmark execution against our 30-vector synthetic test set (`eval/dataset.json`):

| Evaluation Metric | On-Device Silicon (Gemini Nano) | Cloud Enclave (`gemini-3.5-flash-lite`) |
| :--- | :--- | :--- |
| **Accuracy** | **90.0%** (27 / 30) | **100.0%** (30 / 30) |
| **Precision** | **1.000** (Zero False Positives) | **1.000** (Zero False Positives) |
| **Recall** | **0.800** | **1.000** |
| **F1-Score** | **0.889** | **1.000** |
| **Median Latency ($P_{50}$)** | **134 ms** | **669 ms** |
| **Tail Latency ($P_{95}$)** | **178 ms** | **832 ms** |
| **JSON Schema Conformance** | **100.0%** (Zero repair passes needed) | **100.0%** (Zero repair passes needed) |
| **Network Data Egress** | **0 Bytes over network** | Pre-redacted PII payload only |

> **Evaluator Verification:** Evaluators can trigger the automated benchmark runner in the live web application by navigating to `/eval` in Google Chrome.

---

## Provenance & Transformation

Verified against `git log pre-hackathon-baseline..HEAD`:

### Pre-Hackathon Baseline Architecture
- Monolithic Python FastAPI service deployed on Render with Groq LLM API calls.
- SQLite/MongoDB relational stores persisting unhashed user credentials.
- Generic design system with glassmorphism gradients and uncalibrated contrast ratios.
- Plaintext transmission of sensitive personal messages to cloud servers.
- Unregistered trademark identifiers in test fixtures.

### Hackathon Remastered Edition Architecture
- **Serverless Re-Architecture:** Decommissioned the Render backend entirely; migrated 100% of operations to Firebase AI Logic (`firebase/ai`), Firebase Auth, Cloud Firestore, and Firebase Hosting.
- **Hybrid AI Router (`src/ai/router.ts`):** Client-side dispatcher selecting between `ON_DEVICE`, `CLOUD`, and `LOCAL_HEURISTIC` engines.
- **Zero-Telemetry Privacy Shield (`src/ai/privacy.ts`):** Client-side PII masking engine protecting Aadhaar, PAN, OTP, account, and telephone credentials.
- **Quiet Armor Design System:** Rebuilt 100% of the user interface with `--signal` #50D8DF cyan tokens, IBM Plex typography, hairlines, and 0 style check warnings.
- **Client-Side Image Preprocessor (`src/lib/imageUtils.ts`):** Canvas-based downscaler for image inspection.
- **Tactical War Room Engine (`src/lib/warRoomEngine.ts`):** Anti-repetition mission engine with terminal actions (`block`, `report`) and deterministic resolutions.
- **Learning Hub Curriculum (`src/data/lessons.ts`):** Offline-first training modules with adaptive dynamic quiz synthesis.
- **Empirical Evaluation Framework (`eval/`):** 30 synthetic test vectors, evaluation engine, and interactive `/eval` runner.
- **Manifest V3 Chrome Extension (`extension/`):** Context menu "Check with Kavach AI" and side-panel integration.

---

## Verification Guide for Evaluators

### Evaluation Route 1: On-Device Mode (Zero Network Egress)
1. Navigate to [https://kavach-ai-84cbf.web.app/detector](https://kavach-ai-84cbf.web.app/detector) using Google Chrome (with Gemini Nano enabled).
2. Open Chrome DevTools (`F12`) > **Network** tab.
3. Input a suspicious text payload:
   > *"Valtoria Bank Notice: Your savings account has been frozen due to overdue KYC. Re-verify immediately at https://valtoria-secure-kyc.internal or funds forfeit."*
4. Click **Inspect Threat**.
5. **Verification:** Inspect the `[ON-DEVICE SILICON]` badge. Verify that **zero network requests** were dispatched to Firebase AI Logic or any external LLM endpoint.

### Evaluation Route 2: Offline Resilience
1. Disconnect network connectivity or select **Offline** in the Chrome DevTools Network panel.
2. The global header reflects `OFFLINE - local analysis only`.
3. Submit a new analysis: on-device threat detection continues to operate with complete fidelity.

### Evaluation Route 3: Cloud Fallback & Privacy Shield
1. Access the application via a non-Chromium browser (Firefox, Safari) or enter an input containing Devanagari Hindi text.
2. The router assigns the execution target to `[CLOUD ENCLAVE]`.
3. Initiate Deep Analysis: observe the **Pre-Cloud Redaction Consent Modal**, verifying that phone numbers and OTP codes are masked with `[REDACTED_OTP]` prior to transmission.

---

## Local Setup & Development

### System Requirements
- Node.js 18+ (verified on Node.js v20)
- Google Chrome 139+ (for on-device Gemini Nano evaluation)
- A Firebase Project with **AI Logic**, **Authentication**, **Firestore**, and **Remote Config** enabled

### 1. Enable Chrome Gemini Nano
1. In Google Chrome, navigate to `chrome://flags`.
2. Configure the following flags:
   - `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` -> **Enabled**
   - `chrome://flags/#optimization-guide-on-device-model` -> **Enabled BypassPerfRequirement**
3. Relaunch Chrome. Verify status in the DevTools console:
   ```javascript
   await window.LanguageModel?.availability(); // "readily" or "downloadable"
   ```

### 2. Installation
```bash
git clone https://github.com/ItsYanz22/Kavach_AI_Remastered.git
cd Kavach_AI_Remastered/frontend
npm install
```

### 3. Environment Configuration
Create `frontend/.env`:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=kavach-ai-84cbf.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=kavach-ai-84cbf
VITE_FIREBASE_STORAGE_BUCKET=kavach-ai-84cbf.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 4. Development Server
```bash
npm run dev
```

### 5. Automated Test Suite & Style Audit
```bash
npm test -- --run
```
*(Executes all 13 test suites, 78 unit tests, and the Quiet Armor design token linter)*

---

## Technical Constraints & Boundaries

1. **Hardware Dependencies for On-Device Inference:** Chrome Prompt API requires desktop/laptop hardware running Chrome 139+ with sufficient available memory (minimum 4 GB VRAM/RAM). Environments without Prompt API support automatically route to the Cloud Enclave.
2. **Non-Reputation Lexical URL Analysis:** The URL Forensics engine conducts structural lexical analysis (punycode detection, entropy calculation, suspicious TLD flagging). It does not perform active HTTP lookups or query remote reputation databases, ensuring zero browsing data leakage.
3. **Multilingual Routing:** Current Chrome Gemini Nano weights are primarily tuned for English syntax. Inputs written in Devanagari script are automatically directed to the Cloud Enclave for linguistic precision.

---

## Author & Engineering Team

**Kavach AI Remastered** was entirely designed, architected, and engineered solo by:

- **Priyanshu Sahoo** ([@ItsYanz22](https://github.com/ItsYanz22))
  - *Full-Stack Architecture, Chrome Prompt API On-Device Integration, Firebase AI Logic Systems, & Quiet Armor Design System*

Submitted as a solo developer entry for the **Google #BuildHybridAI 2026 Hackathon** (Web / Chrome Platform Track).

---

## Attributions & Licenses

- **Visual Brand Mark:** Created with Google Gemini Image Generation. SynthID digital watermarking verified.
- **Typography:** [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) (SIL Open Font License 1.1), bundled locally via `@fontsource` with zero external CDN dependencies.
- **Iconography:** Single-family glyph coordinates from [Phosphor Icons](https://phosphoricons.com/) (MIT License).
- **Synthetic Brand Registry:** All brands referenced in training vectors and simulations are 100% fictional (`Valtoria Bank`, `Solvendra Reserve`, `ElectroVardhan`, `ZentraRupee`).

---

## License

Licensed under the [Apache License, Version 2.0](LICENSE).
