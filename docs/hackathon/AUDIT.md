# KAVACH AI — PHASE 0 DIAGNOSTIC AUDIT REPORT
**Google #BuildHybridAI 2026 Hackathon**
**Date:** 13 November 2026 | **Auditor:** Lead Engineer (Antigravity) | **Mode:** Read-Only Audit

---

## 1. REPO MAP

- **Primary Repository:** `kavach-ai-cyber-safety` (`https://github.com/ItsYanz22/Kavach-AI.git`)
- **Frontend Framework:** React 18.3.1 (`frontend/package.json#L54`)
- **Build Tool:** Vite 5.4.19 (`frontend/package.json#L88`) with SWC compiler `@vitejs/plugin-react-swc` 3.11.0 (`frontend/package.json#L76`)
- **Language:** TypeScript 5.8.3 (`frontend/package.json#L86`)
- **Package Manager:** npm (managed via `frontend/package-lock.json`)
- **Folder Structure:**
  ```text
  kavach-ai-cyber-safety/
  ├── frontend/
  │   ├── src/
  │   │   ├── auth/          # AuthContext.tsx (custom JWT against Render backend)
  │   │   ├── components/    # AppLayout, AppSidebar, ChatBubble, GlowCard, CircularProgress, ui/ (Radix/Shadcn)
  │   │   ├── hooks/         # use-toast, use-mobile
  │   │   ├── lib/           # api.ts (REST/WS fetch client to Render), utils.ts
  │   │   ├── pages/         # HomePage, WarRoom, ScamDetector, LearningModulesPage, DashboardPage, DefensePage, AnalysisPage, LoginPage, SignupPage, NotFound
  │   │   ├── App.tsx        # React Router routes and QueryClientProvider
  │   │   └── main.tsx       # Vite entrypoint
  │   ├── package.json
  │   ├── vite.config.ts
  │   └── vercel.json
  ├── backend/               # Legacy FastAPI Python backend (to be retired)
  │   ├── agents/            # Groq-based Infiltrator, Forensic, Mentor agents
  │   ├── auth/              # JWT token management & bcrypt hashing
  │   ├── routers/           # auth, detection, learning, debug
  │   ├── database_models.py # SQLAlchemy models (SQLite/PostgreSQL)
  │   ├── mongo_models.py    # Motor MongoDB async models
  │   ├── fallback_scenarios.py # Static fallback scenarios
  │   └── main.py            # FastAPI app & WebSocket endpoint (/ws/war-room)
  ├── docs/                  # Architecture & deployment docs
  ├── render.yaml            # Render deployment config for backend
  └── vercel.json            # Vercel deployment config for frontend
  ```
- **Routing:** `react-router-dom` 6.30.1 (`frontend/src/App.tsx#L28-L43`):
  - `/` -> `HomePage`
  - `/login` -> `LoginPage`
  - `/signup` -> `SignupPage`
  - `/war-room` -> `WarRoom`
  - `/analysis` -> `AnalysisPage`
  - `/defense` -> `DefensePage`
  - `/scam-detector` -> `ScamDetector`
  - `/dashboard` -> `DashboardPage`
  - `/learning` -> `LearningModulesPage`
  - `*` -> `NotFound`
- **State Management:**
  - Server state: `@tanstack/react-query` 5.83.0 (`frontend/src/App.tsx#L20`)
  - Authentication state: `AuthContext.tsx` (`frontend/src/auth/AuthContext.tsx#L6-L30`) storing JWT tokens in `localStorage`
  - Local UI state: standard React `useState` & `useRef`
- **Styling System:** Tailwind CSS 3.4.17 (`frontend/tailwind.config.ts`) with custom CSS variables in `frontend/src/index.css`, Radix UI component primitives (`@radix-ui/*`), Shadcn UI conventions (`class-variance-authority`, `tailwind-merge`), and Framer Motion 11.0.0 (`frontend/package.json#L50`)
- **Test Setup:**
  - Frontend: Vitest 3.2.4 (`frontend/vitest.config.ts`, `frontend/package.json#L89`), `@testing-library/react` 16.0.0, jsdom 20.0.3, `@playwright/test` 1.57.0
  - Backend: Pytest 9.1.1 (`backend/tests/test_scenario_generation.py`)
- **Deploy Config:**
  - Frontend: `vercel.json` with rewrite rules `{ "source": "/(.*)", "destination": "/index.html" }`
  - Backend: `render.yaml` deploying Python 3.11.9 service with `uvicorn main:app`

---

## 2. GIT STATE

- **Repository Visibility:** Public GitHub repository (`https://github.com/ItsYanz22/Kavach-AI.git`)
- **Default Branch:** `main`
- **Pre-Hackathon Baseline Commit:**
  - **Cutoff:** 11 Nov 2026, 13:30 Pacific (= 11 Nov 2026, 21:30 UTC = 12 Nov 2026, 03:00 IST)
  - **Commit Hash:** `a00b4778469d28fd2ee31d51e4955612d984ac27`
  - **Author Date:** `2026-11-11 12:44:46 +0530` (07:14:46 UTC / 10 Nov 23:14:46 PST — strictly before hackathon start)
  - **Commit Subject:** `chore(deploy): remove Google Cloud setup and migrate to Vercel + Render`
  - **Baseline Tag:** To be tagged `pre-hackathon-baseline` in Phase 1
- **License Status:** **NO LICENSE FILE EXISTS**. A standard Apache-2.0 `LICENSE` file must be created at repo root per requirement R5.
- **Working Tree State:** 10 uncommitted files modified locally in `kavach-ai-cyber-safety` (changes to `.env.example`, `mongo_models.py`, `routers/`, `AuthContext.tsx`) and untracked `docs/`. These represent unreleased post-baseline scratch experiments that will be cleanly branched into `hybrid-rebuild`.

---

## 3. AI CALL INVENTORY

| # | Feature | Frontend Caller | Backend Endpoint | Request Payload | Response Shape | AI Type |
|---|---------|-----------------|------------------|-----------------|----------------|---------|
| 1 | **Scam Detector** (Pasted Text) | `frontend/src/pages/ScamDetector.tsx#L46` via `detectScam()` in `frontend/src/lib/api.ts#L222-L227` | `POST /api/scan` (`backend/routers/detection.py#L41-L89`) | `{ text: string }` | `{ classification: "SCAM"\|"SAFE", confidence: number, reason: string }` | Single-turn text classification |
| 2 | **Forensic Explanation** | `frontend/src/pages/AnalysisPage.tsx#L36` via `explainMessage()` in `frontend/src/lib/api.ts#L229-L234`, and `WarRoom.tsx#L242` | `POST /api/explain` (`backend/routers/detection.py#L91-L116`) & `POST /api/learning/simulate/explain` | `{ text: string }` / `{ message: string }` | `{ message_parts: [{ text, highlight_index }], highlights: [{ label, color, icon, tooltip, text }], reasons: string[] }` | Single-turn structured text extraction with token highlights |
| 3 | **Action Recommendation** | `frontend/src/pages/DefensePage.tsx#L42` via `recommendAction()` in `frontend/src/lib/api.ts#L236-L241` | `POST /api/action` (`backend/routers/detection.py#L118-L142`) | `{ text: string }` | `{ actions: [{ icon: string, text: string, detail: string }] }` | Single-turn structured JSON list |
| 4 | **War Room Simulation** | `frontend/src/pages/WarRoom.tsx#L80-L136` | `WebSocket /ws/war-room` (`backend/main.py#L373-L400` & `backend/websocket_manager.py`) | `{ message: string, token?: string }` | `{ scenario_id, sender, message, amount, tip, scam_type, ui_title, ui_description, recommended_actions, await_user_response }` | Multi-turn streaming chat simulating attacker persona |
| 5 | **Scam Scenario Generator** | `frontend/src/lib/api.ts#L243-L247` (`simulateScam`) | `POST /api/simulate` (`backend/routers/detection.py#L144-L150`) | None | `{ message: string }` | Single-turn synthetic generation |

*Note: All existing AI calls are powered by Groq (`backend/agents/agent_manager.py#L6`) using Llama 3 / Qwen models, which violates hackathon rule R1. All must be replaced by Firebase AI Logic (`firebase/ai`).*

---

## 4. BACKEND DEPENDENCY INVENTORY (Render Backend Calls)

| Endpoint | Purpose | Classification | Firebase Replacement Strategy |
|----------|---------|----------------|-------------------------------|
| `POST /api/auth/signup` | User registration | Non-AI (Auth) | **Firebase Authentication**: Anonymous by default, optional Google Sign-In link. Completely eliminates custom auth, bcrypt, and JWT tokens. |
| `POST /api/auth/login` | User login | Non-AI (Auth) | **Firebase Authentication**: `signInAnonymously()` + `linkWithPopup(auth, googleProvider)`. |
| `GET /api/auth/me` | Current profile | Non-AI (Auth) | Firebase Auth `onAuthStateChanged` + Firestore `users/{uid}`. |
| `POST /api/auth/refresh` | Refresh JWT | Non-AI (Auth) | Native Firebase SDK automatic token refresh. |
| `POST /api/scan` | Scam verdict | **AI Inference** | **Firebase AI Logic**: `PREFER_ON_DEVICE` with Gemini Nano / Chrome Prompt API; fallback to cloud `gemini-3.5-flash-lite`. |
| `POST /api/explain` | Threat highlighting | **AI Inference** | **Firebase AI Logic**: Structured output schema returning parsed red flags and highlighted substrings. |
| `POST /api/action` | Recommended actions | **AI Inference** | **Firebase AI Logic**: Structured JSON `safeActions[]` embedded directly in `scamVerdictText`. |
| `POST /api/simulate` | Single-shot scam sample | **AI Inference** | Replaced by client-side synthetic dataset (`eval/dataset.json`) and on-device lesson simulators. |
| `GET /api/history` | Scan history list | Non-AI (Data) | **Cloud Firestore** `users/{uid}/scans` (metadata only) + **IndexedDB** locally in browser for full text (zero cloud privacy leak). |
| `GET /api/learning/modules` | Module catalog | Non-AI (Content) | Bundled static JSON/TypeScript data in `src/data/lessons.ts` (zero network latency, works 100% offline). |
| `GET /api/learning/progress` | User module progress | Non-AI (Data) | **Cloud Firestore** `users/{uid}/progress/{id}`. |
| `POST /api/learning/simulate/submit` | Record War Room score | Non-AI (Data) | **Cloud Firestore** `users/{uid}/warRoom/{id}`. |
| `GET /api/learning/dashboard` | Dashboard stats & XP | Non-AI (Data) | Derived directly from Firestore `users/{uid}` user profile & client aggregation. |
| `WS /ws/war-room` | Live scam chat | **AI Inference** | **Firebase AI Logic**: Cloud multi-turn chat (`gemini-3.5-flash-lite`). Eliminates complex WebSockets and server state. |

**Conclusion:** 100% of the Render backend's duties are superseded by Firebase AI Logic, Firebase Authentication, Cloud Firestore, and client-side static assets. The Render backend is completely unnecessary and should be retired.

---

## 5. FEATURE INVENTORY (Current State)

### 1. War Room (`frontend/src/pages/WarRoom.tsx`)
- **Current Behavior:** Renders a WhatsApp-lookalike interface with an urgent 30-second timer countdown. Opens a WebSocket connection to the Render backend, which queries Groq to roleplay an "Infiltrator" scammer. Includes interactive buttons: "Pay Now" (triggers a fake debit animation and a "You got scammed" modal) and "Analyze" (requests forensic breakdown).
- **Broken / Mock Aspects:**
  - WebSocket connection drops whenever Render's free instance sleeps; reconnect logic loops aggressively (`WarRoom.tsx#L98-L101`).
  - Falls back to canned strings in `backend/fallback_scenarios.py` when Groq API keys are exhausted or rate-limited.
  - Hardcoded "WhatsApp" headers, icons, and real phone number patterns (`+91 9876XXXXX` on line 346).
  - Uses Groq backend instead of Firebase AI Logic (R1 violation).

### 2. Scam Detector (`frontend/src/pages/ScamDetector.tsx`)
- **Current Behavior:** Single text input area with an "Analyze" button. Sends raw text via `POST /api/scan`. Shows a circular score indicator (0-100%) and simple bullet-point reasons extracted by splitting newline characters (`ScamDetector.tsx#L53-L56`).
- **Broken / Mock Aspects:**
  - Does NOT support screenshot / image analysis (required by R5/F5 in master prompt).
  - No Privacy Shield / redaction: raw sensitive text (OTPs, bank accounts, names) is transmitted over the wire unmasked.
  - Zero on-device inference: fails completely with a "Connection Error" screen when offline.
  - No Deep Analysis flow with user consent.
  - No source badge showing execution origin (`On-device` vs `Cloud`).

### 3. Learning Modules (`frontend/src/pages/LearningModulesPage.tsx`)
- **Current Behavior:** Displays cards for 5 scam categories (Phishing, UPI, Social Engineering, Passwords, Forensics) with badges for difficulty and XP reward.
- **Broken / Mock Aspects:**
  - **Completely non-functional learning**: The "Start Learning" button has no click handler or router navigation (`LearningModulesPage.tsx#L197-L206`).
  - No lesson reader screen or interactive educational flow exists.
  - No quiz interface exists in the frontend; no questions exist in the database seed (`backend/seed_db.py`).
  - Completely non-interactive placeholder.

### 4. Supporting Pages
- **AnalysisPage (`frontend/src/pages/AnalysisPage.tsx`):** Displays text with tooltip annotations. Hardcoded to a default electricity disconnection scam if accessed directly.
- **DefensePage (`frontend/src/pages/DefensePage.tsx`):** 4 checklist items. Submitting just navigates back.
- **DashboardPage (`frontend/src/pages/DashboardPage.tsx`):** Displays XP, level, and scan history. Requires login; fails if backend is offline.
- **LoginPage / SignupPage:** Standard email/password forms with high friction.

---

## 6. SECRETS & PRIVACY SCAN

- **Working Tree Findings:**
  - `backend/.env` exists locally. Contains active keys for `GROQ_API_KEY`, `JWT_SECRET_KEY`, `MONGODB_URI`, and `DATABASE_URL`.
  - Ignored by `.gitignore#L29` (`.env`). Must never be committed.
  - Local SQLite databases `database.db` exist in repo root, `backend/`, and `frontend/`.
- **Git History Findings (Scanned 16 commits from `7d64311` to `a00b477`):**
  - **No `.env` file was ever committed to git history.**
  - **No active cloud secrets (Google AI keys, Groq keys, MongoDB URIs) were committed in git history.**
  - Personal author email `sahoopriyanshu12310@gmail.com` appears in standard git commit headers (standard git metadata).
- **Action Plan:**
  - Add explicit `.env*` pattern to root `.gitignore` to prevent any accidental commits of `.env.local` or `.env.production`.
  - Maintain clean placeholder-only `.env.example`.
  - Ensure Firebase App Check debug tokens are never committed.

---

## 7. COMPLIANCE SCAN (Rule R9 & Trademark Verification)

- **Third-Party Brand Infringements Found:**
  1. `backend/fallback_scenarios.py` contains **35+ explicit mentions** of real registered trademarks:
     - Financial: "PhonePe", "SBI", "YONO", "HDFC", "Paytm", "ICICI"
     - Tech/Retail: "Amazon India", "Apple", "YouTube", "Google Maps", "Telegram", "Netflix", "IRCTC", "Indian Oil"
     - Couriers: "FedEx", "BlueDart", "DHL"
  2. `frontend/src/pages/WarRoom.tsx`:
     - Explicit references to "WhatsApp Chat Side" (line 316), "WhatsApp Header" (line 318), and "WhatsApp wallpaper" (line 358).
     - Hardcoded Indian phone number prefix with digits: `+91 9876XXXXX` (line 346).
- **Risk Assessment:**
  - Violates Hackathon Requirement R9: *"No third-party logos or trademarks that suggest endorsement. Scam simulations use fictional bank, courier and company names only."*
- **Remediation:**
  - Replace all entities across scenarios, system prompts, and UI with fictional entities:
    - Banks: *Vanguard Federal*, *Apex Trust Bank*, *Zenith National*
    - Payment Apps: *SwiftPay*, *QuickRupee*, *FlexiPay*
    - E-Commerce/Logistics: *OmniStore*, *ChronoExpress*, *Atlas Logistics*
    - Social/Chat: *ChatSphere*, *PingWire*
  - Re-theme War Room as a modern neutral "Cyber Threat Sandbox" instead of copying WhatsApp's brand identity.

---

## 8. ROUTING DESIGN MAPPING

| Feature | Master Prompt Policy | Mode | Expected Tokens | Can Run On-Device? | Notes & Safeguards |
|---------|----------------------|------|-----------------|--------------------|--------------------|
| **Scam Verdict (Text)** | `scamVerdictText` | `PREFER_ON_DEVICE` | ~300 - 800 tokens | **YES** | Single-turn structured JSON (`riskLevel`, `confidence`, `scamType`, `redFlags[]`, `safeActions[]`, `explanation`). Redacts before cloud fallback. |
| **Scam Verdict (Screenshot)** | `scamVerdictImage` | `PREFER_ON_DEVICE` | ~1,500 tokens (image + prompt) | **YES** | Browser converts uploaded image to JPEG/PNG via Canvas and downscales to max 1024px before passing to SDK. |
| **Privacy Shield** | `privacyMask` | Deterministic Rules + `ONLY_ON_DEVICE` | ~200 - 500 tokens | **YES** | Pure regex masking (phones, emails, OTPs, cards, UPI IDs, Aadhaar/PAN) + local Gemini Nano entity refinement. Never sent to cloud for redaction. |
| **Deep Analysis** | `deepAnalysis` | Cloud Only (`gemini-3.5-flash-lite`) | ~1,200 - 2,500 tokens | NO (Cloud by design) | Triggered **only on user click** and operates **only on redacted text**. Explains threat playbook and next steps. |
| **URL Checker** | `urlCheck` | Local Lexical + `PREFER_ON_DEVICE` | ~200 - 400 tokens | **YES** | Pure-code lexical heuristics (punycode, homoglyphs, excessive subdomains, IP hosts, shorteners), followed by on-device plain English explanation. No network reputation claims. |
| **War Room Simulation** | `warRoomChat` | Cloud Only (`gemini-3.5-flash-lite`) | Multi-turn (> 3,000 tokens) | NO (Cloud by design) | Multi-turn chat is not supported on-device (Fact F6). Cloud multi-turn session with scenario system prompts and end-of-round debrief scoring. |
| **Learning Quiz & Feedback** | `learningQuiz` | `PREFER_ON_DEVICE` | ~500 - 1,000 tokens | **YES** | Generated on-device from bundled static lesson texts (`src/data/lessons.ts`). Completely offline-capable. |
| **Multilingual (Hindi)** | `hindiTranslation` | Cloud Only | > 1,500 tokens | NO (Cloud by design) | Local Gemini Nano multilingual capabilities are constrained; cloud fallback ensures complete, non-broken Hindi translation. |
| **Over-budget Text** | Token size guard | Cloud Fallback | > 9,216 tokens | NO | `src/ai/budget.ts` catches inputs exceeding character budget threshold, executes local redaction, and routes to cloud with visible badge. |

---

## 9. TARGET ARCHITECTURE & KEEP / REWRITE / RETIRE PROPOSAL

### Proposed Architecture: Serverless Client-to-Firebase Web Application

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        CHROME BROWSER (CLIENT)                         │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                      REACT 18 + VITE SPA                       │   │
│   │  - AppHeader & Persistent Status Chip (On-device / Cloud / Off)│   │
│   │  - Scam Detector (Text & Screenshot) + Honest Source Badges    │   │
│   │  - URL Lexical Inspector                                       │   │
│   │  - War Room Threat Simulator (Fictional Scenarios + Debrief)   │   │
│   │  - Interactive Learning Hub (Offline Lessons + On-device Quiz) │   │
│   │  - Transparency & Settings Page                                │   │
│   └───────────────────────────────┬────────────────────────────────┘   │
│                                   │                                    │
│   ┌───────────────────────────────▼────────────────────────────────┐   │
│   │                      src/ai/ UNIFIED CORE                      │   │
│   │  - client.ts      (Firebase getAI with GoogleAIBackend)        │   │
│   │  - deviceModel.ts (Chrome Prompt API availability & prepare)   │   │
│   │  - privacy.ts     (Deterministic Privacy Shield redaction)     │   │
│   │  - budget.ts      (Token & character size guards)              │   │
│   │  - router.ts      (Policy-based inference router & cache)      │   │
│   └───────────────┬────────────────────────────────┬───────────────┘   │
│                   │                                │                   │
│         [PREFER_ON_DEVICE]                  [CLOUD FALLBACK]           │
│                   │                                │                   │
│   ┌───────────────▼────────────────┐               │                   │
│   │      CHROME PROMPT API         │               │                   │
│   │    (Gemini Nano On-Device)     │               │                   │
│   │  - Scam verdict (text & img)   │               │                   │
│   │  - Privacy refinement          │               │                   │
│   │  - URL explanation             │               │                   │
│   │  - Learning quiz generation    │               │                   │
│   └────────────────────────────────┘               │                   │
└────────────────────────────────────────────────────┼───────────────────┘
                                                     │
               ┌─────────────────────────────────────┴───────────────┐
               ▼                                                     ▼
┌──────────────────────────────┐              ┌──────────────────────────────┐
│     FIREBASE AI LOGIC        │              │      FIREBASE PLATFORM       │
│  - Cloud gemini-3.5-flash-lite│              │  - Firebase Auth (Anonymous) │
│  - War Room multi-turn chat  │              │  - Cloud Firestore (Metadata)│
│  - Deep analysis (redacted)  │              │  - Firebase Remote Config    │
│  - Multilingual support      │              │  - Firebase App Check        │
└──────────────────────────────┘              └──────────────────────────────┘
```

### Keep / Rewrite / Retire Decisions

| Major Component | Action | Detailed Rationale |
|-----------------|--------|--------------------|
| **Backend (`backend/` entire folder)** | **RETIRE** | Replace entire FastAPI Python backend with Firebase AI Logic, Firestore, and Auth. Eliminates cold-start latency on Render free tier, server maintenance, and secret management. The frontend becomes a high-performance serverless SPA. |
| **API Client (`frontend/src/lib/api.ts`)** | **RETIRE** | Obsolete once backend is retired. Replaced with `src/ai/router.ts` and `src/lib/firebase.ts`. |
| **Auth (`frontend/src/auth/`)** | **REWRITE** | Replace custom JWT and bcrypt authentication with Firebase Authentication (seamless Anonymous sign-in by default, optional Google account linking). |
| **Scam Detector (`frontend/src/pages/ScamDetector.tsx`)** | **REWRITE** | Rebuild around `src/ai/router.ts`. Add screenshot dropzone with canvas conversion, Privacy Shield redaction preview, honest source badges (`On-device` / `Cloud`), and explicit Deep Analysis trigger. |
| **AnalysisPage & DefensePage** | **MERGE / RETIRE** | Consolidate disparate pages into the unified Scam Detector verdict card (expandable threat breakdown and actionable defense checklist). |
| **War Room (`frontend/src/pages/WarRoom.tsx`)** | **REWRITE** | Remove WebSockets; implement multi-turn chat via Firebase AI Logic cloud generative model. Remove WhatsApp brand copying and real brand names. Add live red-flag tracker, structured scoring, and XP debrief. |
| **Learning Hub (`frontend/src/pages/LearningModulesPage.tsx`)** | **REWRITE** | Transform from empty cards to a full interactive educational module. Ship curated offline lesson texts in `src/data/lessons.ts` and generate dynamic quizzes and evaluations on-device via Gemini Nano. |
| **Dashboard (`frontend/src/pages/DashboardPage.tsx`)** | **REWRITE** | Connect to Cloud Firestore (`users/{uid}`) for XP, level, and metadata history; query IndexedDB for local scan history. |
| **UI Components (`frontend/src/components/ui/`)** | **KEEP & EXPAND** | Keep existing Shadcn / Radix primitives. Add custom `InferenceBadge.tsx`, `SystemStatusChip.tsx`, and `RedactionPreviewDialog.tsx`. |
| **Styling & Core Setup (`tailwind.config.ts`, `vite.config.ts`)** | **KEEP** | Excellent foundation with Tailwind CSS and Vite SWC. Update bundle chunking for lazy loading. |
| **`src/ai/` (New Folder)** | **CREATE** | The central hybrid engine containing `client.ts`, `deviceModel.ts`, `router.ts`, `budget.ts`, and `privacy.ts`. |

---

## PHASE 0 GATE EVALUATION
- **Task Deliverables:** `AUDIT.md` and `PROGRESS.md` created.
- **Source Code Integrity:** 0 source code files modified during Phase 0.
- **Gate Recommendation:** **PASS** (Ready for Product Owner review and approval).
