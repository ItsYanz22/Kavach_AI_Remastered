# KAVACH AI REMASTERED × #BuildHybridAI 2026 — PROGRESS TRACKER

> **Rule:** Every task must record one of: `NOT STARTED` / `IMPLEMENTED` / `VERIFIED` / `BLOCKED`. A task is marked `VERIFIED` only when hard evidence (test output, terminal/console logs, or confirmed human check) is pasted. Code that compiles is `IMPLEMENTED`, not `VERIFIED`.

---

## Phase 0 — Diagnostic Audit
- [x] **0.1 Repo Map:** Framework, build tool, language, package manager, routing, state management, styling, test setup, deploy config.  
  **Status:** `VERIFIED`  
  *Evidence:* Documented in `AUDIT.md` Section 1 citing `frontend/package.json`, `App.tsx`, `api.ts`, `vercel.json`.
- [x] **0.2 Git State & Baseline Commit:** Public repo check, default branch, cutoff commit before 11 Nov 2026 13:30 Pacific, license check.  
  **Status:** `VERIFIED`  
  *Evidence:* Commit `a00b4778469d28fd2ee31d51e4955612d984ac27` (2026-11-11 12:44:46 +0530) identified; no LICENSE file in old repo.
- [x] **0.3 AI Call Inventory:** Every frontend AI trigger documented (files, functions, endpoints, payloads, response shapes, single vs multi-turn).  
  **Status:** `VERIFIED`  
  *Evidence:* Documented in `AUDIT.md` Section 3 detailing 5 distinct AI triggers in `ScamDetector.tsx`, `AnalysisPage.tsx`, `DefensePage.tsx`, `WarRoom.tsx`, `api.ts`.
- [x] **0.4 Backend Dependency Inventory:** Classify every Render backend endpoint as AI vs non-AI; define Firebase replacement.  
  **Status:** `VERIFIED`  
  *Evidence:* Documented in `AUDIT.md` Section 4 mapping all 14 backend endpoints to Firebase Auth, AI Logic, Firestore, or static client assets.
- [x] **0.5 Feature Inventory:** Current behavior, mock aspects, and broken parts of War Room, Scam Detector, and Learning.  
  **Status:** `VERIFIED`  
  *Evidence:* Full breakdown in `AUDIT.md` Section 5 identifying non-interactive learning buttons, WebSocket drops, and raw unredacted transmissions.
- [x] **0.6 Secrets Scan:** Audit working tree and git history for keys, tokens, `.env` files, and personal data.  
  **Status:** `VERIFIED`  
  *Evidence:* Scanned all 16 commits in git history (0 active secrets committed). Identified `backend/.env` in working tree properly gitignored.
- [x] **0.7 Compliance Scan:** Scan assets and sample content for real brand names, logos, and trademarks.  
  **Status:** `VERIFIED`  
  *Evidence:* Identified 35+ trademark violations in `backend/fallback_scenarios.py` and "WhatsApp" brand copying in `WarRoom.tsx`.
- [x] **0.8 Routing Design Mapping:** Map every existing and new AI feature to the hybrid routing table; flag on-device constraints.  
  **Status:** `VERIFIED`  
  *Evidence:* Routing matrix in `AUDIT.md` Section 8 defining on-device vs cloud paths and token limits.
- [x] **0.9 Target Architecture & Keep/Rewrite/Retire Proposal:** Propose client-to-Firebase serverless architecture and component decisions.  
  **Status:** `VERIFIED`  
  *Evidence:* Architecture diagram and keep/rewrite/retire matrix in `AUDIT.md` Section 9 detailing full retirement of the Render backend.

---

## Phase 0.5 — Owner Decisions, Backend Logic Audit, New Repository
- [x] **0.5.1 Owner Decisions (D1–D4):** Adopt new clean repo `Kavach_AI_Remastered`, honest provenance, port all backend logic, exclude dirty working tree.  
  **Status:** `VERIFIED`  
  *Evidence:* Decisions documented in `AUDIT_BACKEND.md`; remote `https://github.com/ItsYanz22/Kavach_AI_Remastered.git` configured.
- [x] **0.5.2 Backend Logic Audit (B1–B10):** Audit agents, War Room engine, detection router, learning router, fallback scenarios, models, auth, and honest losses.  
  **Status:** `VERIFIED`  
  *Evidence:* Comprehensive documentation with citations in `AUDIT_BACKEND.md` Sections 2 and 4.
- [x] **0.5.3 Errata (E1–E4):** Verify db/env git history (`git ls-files` + `git log`), web search verification of fictional brand names, token estimates, upstream status.  
  **Status:** `VERIFIED`  
  *Evidence:* Pasted terminal outputs and search verification in `AUDIT_BACKEND.md` Section 1.
- [x] **0.5.4 Repository Setup & Baseline Tagging (C1–C3):** Clean history import from `a00b477`, disable push to legacy remote, tag `pre-hackathon-baseline`, create `hybrid-rebuild`, add Apache-2.0 LICENSE, harden `.gitignore`.  
  **Status:** `VERIFIED`  
  *Evidence:* `git remote -v`, `git tag -n`, `git commit` logs in terminal.
- [x] **0.5.5 Hackathon Documentation Preservation (C2d):** Archive all prompt instructions, audits, and progress records in `docs/hackathon/`.  
  **Status:** `VERIFIED`  
  *Evidence:* Committed to branch `hybrid-rebuild`.

---

## Phase 1 — Foundation & Hybrid Spike
- [x] **1.1 Branch & Baseline Tag:** Create branch `hybrid-rebuild`; tag commit `a00b477` as `pre-hackathon-baseline`.  
  **Status:** `VERIFIED`  
  *Evidence:* `git ls-remote --tags origin` confirms `pre-hackathon-baseline`.
- [x] **1.2 Firebase SDK & App Check Setup:** Add `firebase` package (latest stable 13.3.0); create `src/lib/firebase.ts` with App Check (debug provider for localhost, ReCaptchaEnterprise for production); add `.env.example`.  
  **Status:** `IMPLEMENTED`  
  *Evidence:* Commit `9c0f6fb`; `npm run build` succeeds cleanly.
- [x] **1.3 AI Client:** Create `src/ai/client.ts` with `getAI` and `GoogleAIBackend`.  
  **Status:** `IMPLEMENTED`  
  *Evidence:* Exported `ai` instance configured with `GoogleAIBackend`.
- [x] **PM-4 Port:** Replace Groq agent manager client with Firebase AI Logic client SDK.  
  **Status:** `IMPLEMENTED`
- [x] **1.4 Device Model Manager:** Create `src/ai/deviceModel.ts` with availability checks and gesture-initiated `prepare()` with download progress callback.  
  **Status:** `IMPLEMENTED`  
  *Evidence:* Implemented availability query + `model.initializeDeviceModel()`.
- [x] **1.5 Temporary `/spike` Page:** UI with "Prepare on-device AI" button, progress bar, textarea, 4 inference mode buttons, source badge, and latency display.  
  **Status:** `IMPLEMENTED`  
  *Evidence:* `frontend/src/pages/SpikePage.tsx` wired to `/spike` route in `App.tsx`.
- [x] **1.6 Structured Output Spike:** Structured verdict call (`riskLevel`, `scamType`, `redFlags[]`, `advice`) configured for both `inCloudParams` and `onDeviceParams`.  
  **Status:** `IMPLEMENTED`  
  *Evidence:* Fact F11 dual-configuration with `verdictSchema` and `responseConstraint`.
- [ ] **1.V Verification Suite (V1–V5):**  
  - V1: Chrome with flag on, model downloaded -> `PREFER_ON_DEVICE` shows `ON_DEVICE` (`NOT STARTED`)  
  - V2: Offline mode -> `ONLY_ON_DEVICE` answers (`NOT STARTED`)  
  - V3: Chrome without model -> `PREFER_ON_DEVICE` shows `IN_CLOUD`; `ONLY_ON_DEVICE` shows handled error (`NOT STARTED`)  
  - V4: Structured call parses valid JSON on both paths (`NOT STARTED`)  
  - V5: App Check debug token succeeds with cloud call (`NOT STARTED`)  
  **Status:** `NOT STARTED` (Awaiting human verification walkthrough in browser)

---

## Phase 2 — Hybrid AI Core (The Router)
- [ ] **2.1 Public Router API:** Create `src/ai/router.ts` (`runTask` API with policy caching, latency tracking, fallback reasons).  
  **Status:** `NOT STARTED`
- [ ] **2.2 Token Budget Guard:** Create `src/ai/budget.ts` with character-based estimation and configurable threshold.  
  **Status:** `NOT STARTED`
- [ ] **2.3 Privacy Shield:** Create `src/ai/privacy.ts` (deterministic masking of phone, email, OTP, cards, UPI IDs, Aadhaar/PAN + optional on-device refinement).  
  **Status:** `NOT STARTED`
- [ ] **2.4 Task: `scamVerdictText`:** `PREFER_ON_DEVICE`, structured JSON verdict with automatic pre-fallback redaction.  
  **Status:** `NOT STARTED`
- [ ] **PM-2 Port:** Forensic prompt and classification logic ported to `src/ai/policies/scamVerdictPolicy.ts`.  
  **Status:** `NOT STARTED`
- [ ] **PM-3/10 Port:** Action recommendations merged into structured output schema in `scamVerdictPolicy.ts`.  
  **Status:** `NOT STARTED`
- [ ] **PM-9 Port:** Forensic highlight span extraction configured via `Schema.object`.  
  **Status:** `NOT STARTED`
- [ ] **2.5 Task: `scamVerdictImage`:** Inline image handler with client-side canvas conversion to PNG/JPEG and downscaling.  
  **Status:** `NOT STARTED`
- [ ] **2.6 Task: `deepAnalysis`:** Cloud-only task on redacted text requiring explicit user consent.  
  **Status:** `NOT STARTED`
- [ ] **2.7 Task: `urlCheck`:** Pure-code lexical heuristics followed by on-device plain-language explanation.  
  **Status:** `NOT STARTED`
- [ ] **2.8 Task: `warRoomChat`:** Cloud multi-turn chat simulation with fictional entities and debrief scoring.  
  **Status:** `NOT STARTED`
- [ ] **PM-1 Port:** Infiltrator prompt rewritten with verified fictional brands (`src/ai/policies/warRoomPolicy.ts`).  
  **Status:** `NOT STARTED`
- [ ] **PM-5 Port:** 25-category fallback taxonomy ported to `src/data/fallbackScenarios.ts` with fictional brands.  
  **Status:** `NOT STARTED`
- [ ] **PM-6 Port:** Scenario diversity and session-aware anti-repetition engine in `src/lib/warRoomEngine.ts`.  
  **Status:** `NOT STARTED`
- [ ] **PM-7 Port:** Multi-turn continuation logic ported to Firebase AI Logic chat session.  
  **Status:** `NOT STARTED`
- [ ] **PM-8 Port:** Terminal action handlers (block/report) ported in `src/lib/warRoomEngine.ts`.  
  **Status:** `NOT STARTED`
- [ ] **PM-17 Port:** War Room session state machine and cooldown locks in `src/hooks/useWarRoom.ts`.  
  **Status:** `NOT STARTED`
- [ ] **2.9 Task: `learningQuiz` & `learningFeedback`:** `PREFER_ON_DEVICE` generation from static lesson text.  
  **Status:** `NOT STARTED`
- [ ] **PM-14 Port:** Module catalogue metadata and lesson content in `src/data/lessons.ts`.  
  **Status:** `NOT STARTED`
- [ ] **2.10 Offline Handling:** Resilient offline detection; on-device tasks continue, cloud tasks return typed error.  
  **Status:** `NOT STARTED`
- [ ] **2.11 Error Taxonomy:** Structured error mapping (ModelUnavailable, DownloadInProgress, OverBudget, Offline, AppCheckFailed, QuotaExceeded, InvalidJson).  
  **Status:** `NOT STARTED`
- [ ] **2.12 Hindi Language Check:** Test on-device Hindi handling; route through cloud if unreliable.  
  **Status:** `NOT STARTED`
- [ ] **2.13 Unit Tests:** Vitest test suite for router policies, budget guard, redaction patterns, URL heuristics, and JSON repair.  
  **Status:** `NOT STARTED`
- [ ] **PM-T Port:** Vitest suite validating scenario schema, diversity, continuation, and state machine (`src/ai/tests/`).  
  **Status:** `NOT STARTED`
- [ ] **2.S (Stretch) War Room Lite:** Offline single-turn rolling transcript simulation.  
  **Status:** `NOT STARTED`

---

## Phase 3 — Firebase Product Layer
- [ ] **3.1 Authentication:** Anonymous sign-in by default; optional Google sign-in account linking.  
  **Status:** `NOT STARTED`
- [ ] **PM-16 Port:** Replace custom JWT & bcrypt auth with Firebase Auth (`src/lib/firebase.ts`).  
  **Status:** `NOT STARTED`
- [ ] **3.2 Firestore Data Model:** Set up `users/{uid}`, `progress/{id}`, `scans/{id}` (metadata only, NO raw text/images), and `warRoom/{id}`. IndexedDB for local text history.  
  **Status:** `NOT STARTED`
- [ ] **PM-15 Port:** Map SQLite/MongoDB models to Cloud Firestore document collections (`src/lib/firestore.ts`).  
  **Status:** `NOT STARTED`
- [ ] **3.3 Security Rules & Tests:** User-isolated Firestore security rules validated with security auditor and emulator tests.  
  **Status:** `NOT STARTED`
- [ ] **3.4 Remote Config:** In-app defaults for cloud model name, budget threshold, feature flags, and version checks.  
  **Status:** `NOT STARTED`
- [ ] **3.5 App Check Hardening:** Enforcement in console for AI Logic and Firestore; debug provider locally, reCAPTCHA Enterprise hosted.  
  **Status:** `NOT STARTED`
- [ ] **3.6 XP Engine:** Deterministic gamification logic for lessons, quizzes, and War Room red-flag spotting.  
  **Status:** `NOT STARTED`
- [ ] **PM-11 Port:** XP award matrix ported to client (`src/lib/xpEngine.ts`).  
  **Status:** `NOT STARTED`
- [ ] **PM-12 Port:** Security score formula ported to client (`src/lib/xpEngine.ts`).  
  **Status:** `NOT STARTED`
- [ ] **PM-13 Port:** Achievement unlock rules ported to client (`src/lib/achievements.ts`).  
  **Status:** `NOT STARTED`
- [ ] **3.7 Backend Retirement:** Complete retirement of Render backend; zero reliance on cold-starting servers.  
  **Status:** `NOT STARTED`

---

## Phase 4 — Product & UI Redesign
- [ ] **4.0 Design Proposal:** One-page design proposal (information architecture, navigation, colors, typography, screen descriptions).  
  **Status:** `NOT STARTED`
- [ ] **4.1 Onboarding Screen:** Value proposition, on-device model downloader gesture, cloud-only continuation path.  
  **Status:** `NOT STARTED`
- [ ] **4.2 Scam Detector Screen:** Text and screenshot analysis, verdict card, red flag highlights, safe actions, source badges, deep analysis consent modal.  
  **Status:** `NOT STARTED`
- [ ] **4.3 URL Checker Screen:** Lexical indicators, on-device plain explanation, clear non-reputation disclaimer.  
  **Status:** `NOT STARTED`
- [ ] **4.4 War Room Screen:** Scenario picker with fictional organizations, interactive chat, live red-flag tracker, end-of-round debrief scoring.  
  **Status:** `NOT STARTED`
- [ ] **4.5 Learning Hub Screen:** Category browser, rich lesson reader, dynamic on-device quiz, instant feedback, XP rewards.  
  **Status:** `NOT STARTED`
- [ ] **4.6 Progress & XP Screen:** User level, streaks, metadata scan history, on-device local scan archive.  
  **Status:** `NOT STARTED`
- [ ] **4.7 Transparency & Settings Screen:** Plain-English routing table, live session metrics (on-device vs cloud calls), data purge controls.  
  **Status:** `NOT STARTED`
- [ ] **PM-18 Port:** Visual client-side AI Transparency & Routing Monitor replacing debug endpoints (`src/pages/SettingsPage.tsx`).  
  **Status:** `NOT STARTED`
- [ ] **4.8 Responsive & Accessible Polish:** WCAG AA contrast, keyboard navigation, reduced motion, persistent hybrid status chip.  
  **Status:** `NOT STARTED`
- [ ] **4.9 Decommission `/spike`:** Remove temporary test page from production navigation.  
  **Status:** `NOT STARTED`

---

## Phase 5 — Stretch: Chrome Extension (Optional)
- [ ] **5.1 Extension Feasibility Spike:** Manifest V3 side panel with Firebase AI Logic hybrid call and App Check.  
  **Status:** `NOT STARTED`
- [ ] **5.2 Extension Implementation:** Context-menu "Check with Kavach" and side-panel verdict display reusing `src/ai/`.  
  **Status:** `NOT STARTED`

---

## Phase 6 — Hardening, Evaluation & QA
- [ ] **6.1 Evaluation Dataset:** Create `eval/dataset.json` with synthetic scam/safe messages and `eval/README.md`.  
  **Status:** `NOT STARTED`
- [ ] **6.2 Eval Runner & Results:** Execute eval runner across `ONLY_ON_DEVICE` and `ONLY_IN_CLOUD`; commit `eval/results.json` (accuracy, latency, confusion matrix).  
  **Status:** `NOT STARTED`
- [ ] **6.3 Prompt Optimization:** Optimize system prompts based on evaluation results; record before/after diffs.  
  **Status:** `NOT STARTED`
- [ ] **6.4 Test Matrix Verification:** Complete verification of matrix scenarios (a through i).  
  **Status:** `NOT STARTED`
- [ ] **6.5 Security & Privacy Pass:** Final secrets check, dependency audit, verify zero raw user text reaches Firestore or logs.  
  **Status:** `NOT STARTED`
- [ ] **6.6 Performance Optimization:** Bundle size analysis, code splitting, lazy loading for War Room and Learning.  
  **Status:** `NOT STARTED`
- [ ] **6.7 Clean Up:** Purge dead code, test artifacts, and production prompt logging.  
  **Status:** `NOT STARTED`

---

## Phase 7 — Submission Pack & Launch
- [x] **7.1 Open-Source License:** Apache-2.0 license file added and verified in GitHub About section.  
  **Status:** `VERIFIED` (Completed in Phase 0.5)
- [ ] **7.2 Production README.md:** Complete documentation with routing table, honest evaluation numbers, local run instructions, and pre/post baseline summary.  
  **Status:** `NOT STARTED`
- [ ] **7.3 Production Deployment:** Hosted deployment verified on production domain with App Check and authorized domains.  
  **Status:** `NOT STARTED`
- [ ] **7.4 Fresh-Clone Verification:** End-to-end verification of setup instructions from a fresh clone.  
  **Status:** `NOT STARTED`
- [ ] **7.5 Devpost Submission:** Finalize Devpost project submission copy.  
  **Status:** `NOT STARTED`
- [ ] **7.6 Demo Video:** Record 3-minute video covering on-device, offline, screenshot, deep analysis, and War Room flows.  
  **Status:** `NOT STARTED`
- [ ] **7.7 Hackathon Compliance Sign-Off:** Final verification against non-negotiable requirements R1 through R10.  
  **Status:** `NOT STARTED`
- [ ] **7.8 Final Code Freeze:** Final commits tagged and submitted before deadline.  
  **Status:** `NOT STARTED`
