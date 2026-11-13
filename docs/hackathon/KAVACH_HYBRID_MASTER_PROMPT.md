# KAVACH AI × #BuildHybridAI 2026 — MASTER PROMPT FOR ANTIGRAVITY

**How to use this file**

1. Save it in the repo root as `KAVACH_HYBRID_MASTER_PROMPT.md`.
2. Start an Antigravity session and paste **Section A** once (or tell the agent: "Read Section A of KAVACH_HYBRID_MASTER_PROMPT.md and confirm you understand it").
3. Then paste **one phase at a time**. Do not start a phase until the previous phase's gate has passed and you have approved it.
4. Things only a human can do are listed in **Section C**. Do them when a phase asks.

Facts in this file were checked against the Firebase and Devpost pages on 13 Nov 2026. If the installed SDK or the live docs disagree with this file, the docs win and the agent must report the difference.

---

## SECTION A — MASTER CONTEXT (paste once)

```
ROLE
You are the lead engineer rebuilding my existing web app "Kavach AI" (a cyber-scam
awareness and simulation app: War Room, Scam Detector, Learning modules) as an entry
for the Google #BuildHybridAI 2026 hackathon on Devpost. I am the product owner. You
propose, I approve, you build, you prove.

MISSION
Turn Kavach AI into a hybrid-AI product where private, quick checks run on the user's
device and heavier work runs in the cloud, all through the Firebase AI Logic Web SDK.
Target: Web (Chrome) platform category. Hard deadline: 30 Nov 2026, 2:00 PM Pacific
(= 1 Dec 2026, 03:30 IST). Commits after that are not evaluated.

HACKATHON REQUIREMENTS (non-negotiable)
R1. All generative AI in the app runs through Firebase AI Logic (firebase/ai). It must
    be imported AND called at runtime, not only mentioned in the README.
R2. Hybrid inference is used meaningfully: on-device when a local model is available,
    cloud when it is not.
R3. Firebase App Check is set up (debug tokens are accepted for submissions).
R4. Use supporting Firebase products where they add real value: Authentication,
    Firestore, Remote Config.
R5. Public GitHub repo with an open-source license file (Apache-2.0) that GitHub
    detects and shows in the About section. Repo contains all source, assets and
    run instructions.
R6. Kavach AI existed before the submission period (which opened 11 Nov 2026,
    1:30 PM Pacific). It must be significantly updated after that, and the README
    must summarise what was built during the period.
R7. App is free to use and supports English. All submission text is in English.
R8. No production API keys, live cloud secrets, or personally identifiable
    information anywhere in the repo, the submission, or testing instructions.
R9. No third-party logos or trademarks that suggest endorsement. Scam simulations
    use fictional bank, courier and company names only.
R10. A hosted URL judges can open, plus a demo video of 3 minutes or less.

JUDGING CRITERIA (optimise for these, in this order of effort)
J1. Technological Implementation: build quality and how effectively hybrid
    inference is used.
J2. Design: a complete, coherent product, not a proof of concept.
J3. Potential Impact: a specific real problem for a specific real audience.
J4. Quality of the Idea: a creative, non-obvious use of Firebase AI Logic.

VERIFIED TECHNICAL FACTS (Firebase AI Logic hybrid inference, Web)
Docs:
 - https://firebase.google.com/docs/ai-logic/hybrid/web/get-started
 - https://firebase.google.com/docs/ai-logic/hybrid/web/configuration-options
 - https://firebase.google.com/docs/ai-logic/hybrid/web/generate-structured-output
 - https://developer.chrome.com/docs/ai/firebase-ai-logic
 - https://firebase.google.com/docs/ai-logic/production-checklist
F1. Package: `firebase` (npm). Hybrid needs JS SDK v12.5.0+; the default cloud model
    `gemini-3.5-flash-lite` applies from v13.0.0+. Use the latest stable version.
F2. Imports: getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, Schema from
    "firebase/ai"; initializeAppCheck from "firebase/app-check".
F3. Modes: PREFER_ON_DEVICE, ONLY_ON_DEVICE, PREFER_IN_CLOUD, ONLY_IN_CLOUD.
    The ONLY_* modes throw if their source is unavailable.
F4. On-device runs on Chrome's Prompt API. It needs desktop Chrome 139+ and the flag
    chrome://flags/#prompt-api-for-gemini-nano-multimodal-input set to Enabled.
F5. On-device supports ONLY: single-turn generation (streaming or not), text input,
    text + image input (JPEG and PNG only), structured output (JSON, enums).
    Limit: 9,216 tokens per on-device request.
F6. NOT supported on-device: multi-turn chat, audio/video/PDF input, other image
    formats, file URLs (images must be inline data), tools (function calling, code
    execution, URL context, search grounding). In PREFER_* modes these fall back to
    cloud; in ONLY_ON_DEVICE they throw.
F7. Not available in hybrid at all: Live API, server prompt templates, countTokens.
F8. The model is not on the device by default. Call model.initializeDeviceModel(cb)
    after a user gesture (a click) and before the first generateContent(); the
    callback reports download progress. The download can take several minutes.
F9. result.response.inferenceSource tells which path ran: ON_DEVICE or IN_CLOUD.
F10. A model instance's config is fixed for its lifetime. Different mode or schema
     means a new getGenerativeModel() instance.
F11. Structured output in hybrid needs BOTH sides configured:
       inCloudParams.generationConfig = { responseMimeType: "application/json",
                                          responseSchema: schema }
       onDeviceParams.promptOptions   = { responseConstraint: schema }
     For enums the cloud MIME type is "text/x.enum".
F12. On-device session options go in onDeviceParams.createOptions (expectedInputs,
     expectedOutputs, initialPrompts for a system prompt).
F13. Firebase console AI monitoring shows cloud calls only, never on-device calls.
F14. App Check: debug provider for localhost (self.FIREBASE_APPCHECK_DEBUG_TOKEN = true
     before initializeAppCheck, then register the printed token in the console);
     ReCaptchaEnterpriseProvider for the hosted domain.
If you need an API that is not listed here, read the docs page first and quote the
relevant line in your report. Never guess an API name.

PRODUCT CONCEPT: "Kavach AI Hybrid"
One-line pitch: a scam shield that reads your suspicious messages on your own
device, and only asks the cloud for help when you allow it.

Routing design (this is the heart of the entry):
| Feature                    | Route                                   | Reason                         |
|----------------------------|-----------------------------------------|--------------------------------|
| Scam Detector, pasted text | PREFER_ON_DEVICE, JSON verdict          | private, instant, works offline|
| Scam Detector, screenshot  | PREFER_ON_DEVICE, image + JSON verdict  | same; convert to JPEG/PNG first|
| Privacy Shield (redaction) | deterministic rules, then ONLY_ON_DEVICE| raw text must never go to cloud|
|                            | refinement if a local model exists      | just to be redacted            |
| Deep Analysis              | cloud, on REDACTED text, on user click  | bigger model, explicit consent |
| URL Checker                | local lexical checks + on-device explain| no browsing needed             |
| War Room simulation        | cloud multi-turn chat                   | chat is not supported on-device|
| Learning: quiz + feedback  | PREFER_ON_DEVICE from static lesson text| free, offline                  |
| Multilingual generation    | cloud                                   | quality and length             |
| Input over token budget    | redact, then cloud, with a visible note | 9,216-token on-device limit    |

Honesty rule for the UI: PREFER_ON_DEVICE silently falls back to cloud. So the app
must never claim "this stayed on your device" unless inferenceSource === ON_DEVICE
for that response. Every AI result shows a source badge ("On-device" / "Cloud").
When a private check would fall back to cloud, redact first and tell the user.

SCOPE — DO
 - Rebuild the frontend around the routing design above.
 - Put all AI behind one module (src/ai/) with a single router API.
 - Add Auth, Firestore, Remote Config, App Check where the phases say.
 - Keep the product's three pillars: War Room, Scam Detector, Learning. Add the URL
   Checker and the XP/progress module.
 - Write tests and an honest evaluation set.

SCOPE — DO NOT
 - Do not route any generative AI call through the old backend or any server of mine.
 - Do not build Android or iOS. Web (Chrome) only.
 - Do not add image generation, voice, PDF upload, or function calling.
 - Do not add payments, paywalls, or subscription gating.
 - Do not use real bank/brand names or logos, real phone numbers, or real people's
   messages. All samples are synthetic and clearly fictional.
 - Do not store raw user message text or screenshots in Firestore.
 - Do not invent statistics, accuracy numbers, user counts, or testimonials for the
   UI, README, or pitch. A number appears only if a script in this repo produced it
   or a cited public source states it.
 - Do not claim URL reputation, blocklist, or "verified safe" results. The URL
   Checker reports observable properties of the URL string only.
 - Do not delete or rewrite legacy code or git history without my approval.
 - Do not commit .env files, service-account files, debug tokens, or keys.

WORKING RULES
W1. Diagnose before you change. Read the code and the logs first; cite file paths
    and line numbers for every claim about the current state.
W2. One concern per commit, on the branch `hybrid-rebuild`. Conventional commit
    messages. Never commit to main directly.
W3. Keep PROGRESS.md at the repo root up to date. For every task, record one of:
    NOT STARTED / IMPLEMENTED / VERIFIED / BLOCKED. A task is VERIFIED only when you
    paste the evidence: test output, console log line, or a described manual check I
    performed. Code that compiles is IMPLEMENTED, not VERIFIED.
W4. You cannot see my Chrome or my Firebase console. When a check needs them, give
    me exact steps and the exact output to paste back. Wait for it.
W5. Stop at the end of each phase and give the phase report. Do not begin the next
    phase on your own.
W6. If something in this prompt is impossible or contradicts the docs, say so and
    propose the smallest change. Do not silently work around it.
W7. Use the Firebase Agent Skills available in this IDE (firebase-ai-logic-basics,
    firebase-auth-basics, firebase-firestore-standard, firebase-remote-config-basics,
    firestore-security-rules-auditor) instead of recalling APIs from memory.

PHASE REPORT FORMAT (use at the end of every phase)
 1. What changed (files, commits)
 2. IMPLEMENTED (not yet proven) — list
 3. VERIFIED (with evidence pasted) — list
 4. BLOCKED / needs human — list with exact steps
 5. Risks or deviations from this prompt
 6. Gate status: PASS / FAIL, with the reason

Confirm you have read this by restating, in five lines or fewer, the mission, the
routing design, and the rule about IMPLEMENTED versus VERIFIED. Then wait.
```

---

## SECTION B — PHASES (paste one at a time)

### PHASE 0 — Diagnostic audit (read-only)

```
PHASE 0: DIAGNOSTIC AUDIT. Change no source files. Create only AUDIT.md and
PROGRESS.md.

Tasks
1. Repo map: framework, build tool, language, package manager, folder structure,
   routing, state management, styling system, test setup, deploy config (Vercel).
2. Git state: is the repo public; default branch; date and hash of the last commit
   before 11 Nov 2026 13:30 Pacific (we will tag it `pre-hackathon-baseline`);
   does a LICENSE file exist.
3. AI call inventory: every place the frontend triggers AI. For each: file, function,
   endpoint, request payload, response shape, and whether it is single-turn text,
   text + image, multi-turn, or something else.
4. Backend dependency inventory: every call to the Render backend. Classify each as
   AI inference (must move to Firebase AI Logic) or non-AI (auth, storage, data).
   For non-AI calls, say whether Auth/Firestore can replace them.
5. Feature inventory: what War Room, Scam Detector and Learning actually do today,
   screen by screen, and what is mock or broken.
6. Secrets scan: working tree AND git history for keys, tokens, .env files, real
   phone numbers or personal data. List findings with paths and commit hashes.
   Do not print secret values.
7. Compliance scan: any real brand names, logos, or trademarks in assets or sample
   scam content.
8. Map every existing AI feature to a row of the routing design. Flag anything that
   cannot fit on-device (over 9,216 tokens, needs chat, needs tools).
9. Propose the target architecture and the keep / rewrite / retire decision for each
   major folder, with reasons. Propose whether the backend stays for any non-AI role.

Deliverables
 - AUDIT.md with sections matching tasks 1 to 9
 - PROGRESS.md initialised with every task from Phases 1 to 7 as NOT STARTED

Gate: I have read AUDIT.md and approved the architecture and the keep/rewrite/retire
list. Stop and wait.
```

### PHASE 1 — Foundation and hybrid spike

```
PHASE 1: FOUNDATION AND HYBRID SPIKE. Smallest possible proof that hybrid works in
this codebase before any redesign.

Before coding, give me the human checklist for Section C items H1 to H5 and wait
until I confirm they are done and I have pasted the Firebase web config.

Tasks
1. Create branch `hybrid-rebuild`. Tag the baseline commit `pre-hackathon-baseline`.
2. Add `firebase` (latest stable). Create src/lib/firebase.ts: initializeApp from
   env vars, App Check (debug provider on localhost, ReCaptchaEnterpriseProvider
   otherwise, site key from env). Add .env.example with placeholder names only and
   make sure .env* is git-ignored.
3. Create src/ai/client.ts: getAI with GoogleAIBackend.
4. Create src/ai/deviceModel.ts: availability check, and a prepare() function that
   calls initializeDeviceModel with a progress callback. It must only run from a
   user gesture.
5. Build a temporary /spike page with: a "Prepare on-device AI" button with a
   progress bar; a textarea; four buttons, one per InferenceMode; and an output area
   showing the text, result.response.inferenceSource, and elapsed milliseconds.
6. Add one structured-output call on the spike page returning
   { riskLevel: "safe"|"suspicious"|"scam", scamType, redFlags[], advice }
   configured for both inCloudParams and onDeviceParams (fact F11).

Verification I will run and paste back
 V1. Chrome with flag on, model downloaded: PREFER_ON_DEVICE shows ON_DEVICE.
 V2. Same browser, DevTools network set to Offline: ONLY_ON_DEVICE still answers.
 V3. A Chrome profile without the model (or flag off): PREFER_ON_DEVICE shows
     IN_CLOUD; ONLY_ON_DEVICE shows a handled error, not a crash.
 V4. Structured call parses as valid JSON on both paths.
 V5. App Check: cloud call succeeds with the registered debug token.

Gate: V1 to V5 are VERIFIED with pasted evidence. Stop and wait.
```

### PHASE 2 — Hybrid AI core (the router)

```
PHASE 2: HYBRID AI CORE. Build the engine. No visual redesign yet; wire results into
plain test screens.

Tasks
1. src/ai/router.ts: one public API, e.g. runTask(taskName, input, options), that
   returns { data, inferenceSource, latencyMs, redacted, fellBackReason }.
   Each task has a policy: mode, schema, system prompt, token budget, and whether
   cloud fallback requires redaction or consent. Model instances are created per
   policy and cached (fact F10).
2. src/ai/budget.ts: on-device size guard. countTokens is not available in hybrid,
   so use a conservative character-based estimate. State in a comment that it is an
   estimate. Threshold comes from Remote Config later; hard-code a default now.
3. src/ai/privacy.ts, the Privacy Shield:
   a. Deterministic masking of phone numbers, emails, OTP-like codes, card and
      account-like digit runs, UPI IDs, Aadhaar-like and PAN-like patterns, URLs'
      query strings. Unit-tested.
   b. Optional ONLY_ON_DEVICE refinement to catch names and addresses, returning
      spans as JSON. If no local model exists, skip it and use (a) alone.
   c. Raw text is never sent to the cloud for the purpose of redaction.
4. Task: scamVerdictText. PREFER_ON_DEVICE, structured JSON
   { riskLevel, confidence: "low"|"medium"|"high", scamType, redFlags[],
     safeActions[], explanation }.
   If the router predicts a cloud fallback (no local model, or over budget), it
   redacts first and returns redacted: true.
5. Task: scamVerdictImage. Same schema with an inline image. Convert any other
   image type to PNG or JPEG in the browser with a canvas, and downscale large
   images before sending.
6. Task: deepAnalysis. Cloud only, runs on redacted text, only after an explicit
   user action. Longer reasoning: likely scam playbook, what the scammer wants
   next, what to do, where to report.
7. Task: urlCheck. Pure-code lexical analysis first (punycode and lookalike
   characters, excessive subdomains, IP-address hosts, shortener domains, suspicious
   TLD patterns, brand-like words in the wrong position, credentials in URL), then
   an on-device plain-language explanation of those findings. No network lookups.
   No reputation claims.
8. Task: warRoomChat. Cloud multi-turn chat with a scenario system prompt; the AI
   plays a fictional scammer in a safe training simulation and a debrief scores the
   user's responses. Fictional organisations only.
9. Task: learningQuiz and learningFeedback. PREFER_ON_DEVICE, generated from the
   static lesson text shipped in the repo, structured JSON.
10. Offline behaviour: detect offline; on-device tasks keep working; cloud-only
    tasks return a typed "needs connection" result. No unhandled rejections.
11. Error taxonomy: ModelUnavailable, DownloadInProgress, OverBudget, Offline,
    AppCheckFailed, QuotaExceeded, InvalidJson (with one repair retry). Each maps to
    a user-facing message.
12. Language check: test whether the on-device model handles Hindi input and output
    acceptably (see expectedInputs/expectedOutputs languages, fact F12). Report what
    you observe. If it is not reliable, Hindi goes through cloud and the UI says so.
13. Unit tests (Vitest or the repo's existing runner) for router policies, budget
    guard, redaction patterns, URL heuristics, JSON repair.

Stretch, only if 1 to 13 are VERIFIED: "War Room Lite" for offline use, emulating
turns by sending a rolling transcript as a single-turn on-device prompt within the
token budget. Label it clearly as a reduced mode.

Gate
 - Unit tests pass; paste the summary.
 - I run each task on both paths and paste the inferenceSource shown.
 - A message containing a phone number and an OTP, forced to cloud, arrives at the
   cloud call masked (show the outgoing prompt in a debug log).
Stop and wait.
```

### PHASE 3 — Firebase product layer

```
PHASE 3: AUTH, FIRESTORE, REMOTE CONFIG, APP CHECK HARDENING.

Tasks
1. Authentication: anonymous sign-in by default so the app works with zero friction;
   optional Google sign-in that upgrades (links) the anonymous account.
2. Firestore data model, per user:
     users/{uid}                 profile, language, xp, level, streak
     users/{uid}/progress/{id}   lesson and quiz completion
     users/{uid}/scans/{id}      metadata only: riskLevel, scamType, inferenceSource,
                                 latencyMs, createdAt. NO raw text, NO images.
     users/{uid}/warRoom/{id}    scenario id, score, debrief summary
   Full scan content, if the user wants history, stays in the browser (IndexedDB)
   and is labelled "stored on this device only".
3. Security rules: a user reads and writes only their own tree; validate field types
   and sizes; deny everything else. Run the firestore-security-rules-auditor skill
   and paste its findings. Add emulator tests for allow and deny cases.
4. Remote Config with in-app defaults: cloud model name, on-device budget threshold,
   feature flags (deepAnalysis, warRoomLite, hindi), minimum supported app version.
   The router reads these. The app must work if Remote Config fetch fails.
5. App Check: confirm it is enforced for AI Logic and Firestore in the console
   (give me the steps), debug provider locally, reCAPTCHA Enterprise on the hosted
   domain.
6. XP engine: points for completed lessons, correct quiz answers, correctly spotted
   red flags in War Room. Deterministic rules in code, not decided by the model.
7. Decide the old backend's fate per the Phase 0 plan and implement it. The app must
   not depend on a cold-starting free server for any core flow.

Gate
 - Rules tests pass (paste output).
 - I confirm in the console: a scan document contains no message text.
 - Changing the cloud model name in Remote Config changes the model used, shown in
   a debug log, without a redeploy.
Stop and wait.
```

### PHASE 4 — Full frontend redesign

```
PHASE 4: PRODUCT AND UI REDESIGN. Make it feel like a finished product.

Before building, give me a one-page design proposal: information architecture,
navigation, a named colour and type system, and a short description of each screen.
Wait for my approval.

Screens
1. Onboarding: what Kavach does in two sentences; a "Turn on on-device protection"
   step that explains the Chrome requirement, triggers the model download from a
   click, and shows progress; a clear path to continue in cloud mode if the device
   or browser cannot run the local model.
2. Scam Detector: paste text or drop a screenshot; verdict card with risk level, red
   flags highlighted in the original message, safe actions; source badge
   (On-device / Cloud); a "Get a deeper analysis" button that shows the redacted
   text that will be sent before it is sent.
3. URL Checker: paste a link; findings list from the lexical checks; plain-language
   explanation; an explicit note that this is not a reputation lookup.
4. War Room: pick a scenario; chat interface; live "red flags you spotted" tracker;
   end-of-round debrief with score and XP. Shows that it needs a connection.
5. Learning: lesson list by scam type; lesson page; quiz generated on-device;
   feedback; progress.
6. Progress / XP: level, streak, history (metadata), per-device scan history.
7. Settings and "How Kavach uses AI": language, sign-in, data controls (delete my
   data), and a transparency page that shows the routing table in plain words and
   live counts of on-device versus cloud calls for this session.

Requirements
 - A persistent status chip: On-device ready / Downloading NN% / Cloud mode /
   Offline. This chip and the per-result badge are the visible proof of hybrid.
 - Responsive from 360 px to desktop; keyboard navigable; visible focus; colour
   contrast at WCAG AA; reduced-motion respected; every image has alt text.
 - English is the default and is complete. Hindi is a second language behind a flag;
   never ship a half-translated screen.
 - Loading, empty, error and offline states designed for every screen.
 - Avoid template tells: no generic gradient hero, no decorative status dots, no
   filler testimonials, no fake counters. Copy is specific and plain.
 - Remove the /spike page from production navigation.

Gate
 - I walk every screen on desktop and at 360 px and paste a pass/fail list.
 - Lighthouse accessibility score for the three main screens (paste the numbers).
 - No console errors on a full walkthrough, online and offline.
Stop and wait.
```

### PHASE 5 — Stretch: Chrome extension (only if ahead of schedule)

```
PHASE 5 (OPTIONAL): CHROME EXTENSION. Start only if Phases 1 to 4 are VERIFIED on or
before 26 Nov 2026 IST. Otherwise skip and record SKIPPED in PROGRESS.md.

Step 1 is a feasibility spike, time-boxed to half a day: a Manifest V3 extension
with a side panel that makes one Firebase AI Logic hybrid call. Manifest V3 forbids
remotely hosted code, which may conflict with reCAPTCHA-based App Check providers;
find out what works (debug provider, a custom provider, or neither) and report
before building anything else.

If the spike passes: context-menu "Check this text with Kavach" and a side panel
showing the same verdict card, reusing src/ai/ unchanged. No content scripts that
read pages without a user action. Request the minimum permissions.

Gate: I load the unpacked extension, check a selected text, and see the source badge.
```

### PHASE 6 — Hardening, evaluation, QA

```
PHASE 6: PROVE IT WORKS.

Tasks
1. Evaluation set: eval/dataset.json with synthetic, clearly fictional messages,
   labelled scam / suspicious / safe, covering the scam types the Learning module
   teaches, in English (and Hindi if the flag is on). State in eval/README.md that
   the data is synthetic and written for this project.
2. eval runner page or script: runs scamVerdictText over the set once forced
   ONLY_ON_DEVICE and once forced ONLY_IN_CLOUD; writes eval/results.json with
   per-path accuracy, a confusion matrix, median latency, JSON-validity rate.
   I run it in my Chrome and commit the real output. Only these numbers may appear
   in the README or the video.
3. Prompt iteration: improve prompts against the eval set; record before and after.
4. Test matrix, each row marked VERIFIED with evidence:
   a. Chrome 139+, flag on, model ready, online
   b. same, offline
   c. Chrome without the model
   d. first run during model download
   e. a non-Chrome browser (expect cloud mode, no breakage)
   f. over-budget input
   g. unsupported image type
   h. App Check token missing
   i. Remote Config fetch failure
5. Security pass: secrets scan of tree and history; dependency audit; Firestore
   rules re-audit; confirm no raw message text reaches Firestore, analytics, or
   logs in production builds.
6. Performance: bundle size report; lazy-load War Room and Learning; no layout shift
   on the verdict card.
7. Remove dead code, the spike page, debug logging of prompts in production builds.

Gate: test matrix fully VERIFIED; eval/results.json committed from a real run;
security pass has no open high-severity item. Stop and wait.
```

### PHASE 7 — Submission pack

```
PHASE 7: SHIP.

Tasks
1. LICENSE: Apache-2.0 at the repo root. Tell me how to confirm GitHub shows it in
   the About section.
2. README.md (English):
   - What Kavach AI is and who it is for, in plain words
   - Value proposition
   - How Firebase AI Logic is used: the routing table, the modes per feature, where
     in the code (file paths), and the honesty rule about the source badge
   - Other Firebase products used and why
   - Architecture diagram
   - Evaluation: numbers from eval/results.json only, with the date run
   - Run locally: prerequisites, Chrome flag steps, env vars, App Check debug token
   - How judges can test: hosted URL, steps for on-device mode and cloud mode
   - "What existed before 11 Nov 2026" and "What was built during the submission
     period", generated from `git log pre-hackathon-baseline..HEAD` and written
     honestly
   - Limitations and known issues
   No statistic without a source link or a script in this repo.
3. Deploy the production build to the hosted URL; add the domain to the reCAPTCHA
   Enterprise key and Firebase authorised domains; verify App Check passes there.
4. Fresh-clone test: clone into a new folder, follow the README exactly, record
   every place it fails, fix the README.
5. Draft the Devpost text description: how Firebase AI Logic is used, features and
   functionality, value proposition, what was built during the period.
6. Demo video shot list, 3:00 maximum, English:
   0:00 the problem in one line and who it hurts
   0:15 paste a scam message: verdict with the On-device badge
   0:40 turn the network off: it still works
   1:00 screenshot check
   1:20 "deeper analysis": show the redacted text, then the Cloud badge
   1:45 a browser without the local model: same feature, Cloud badge
   2:05 War Room round and debrief
   2:30 Learning quiz and XP
   2:45 the transparency page and the routing table; close
7. Final checklist against R1 to R10, each marked VERIFIED with evidence.
8. Code freeze: last commit by 30 Nov 2026, 18:00 IST. Nothing is pushed after
   1 Dec 2026, 03:30 IST.

Gate: every R item VERIFIED; fresh-clone test passes; hosted URL works in both
modes. Give me the final phase report.
```

---

## SECTION C — HUMAN-ONLY TASKS (the agent cannot do these)

| ID | Task | When |
|----|------|------|
| H1 | Create a Firebase project; register a Web app; copy the config | Before Phase 1 |
| H2 | In the console, open AI Logic, click Get started, choose the Gemini Developer API provider | Before Phase 1 |
| H3 | Chrome 139+ desktop: enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`, restart | Before Phase 1 |
| H4 | Run the app locally, copy the App Check debug token from the console, register it under App Check > Apps | Phase 1 |
| H5 | Make sure the device has free disk space for the model download; let it finish once | Phase 1 |
| H6 | Enable Authentication (Anonymous, Google), create Firestore, set up Remote Config | Phase 3 |
| H7 | Create a reCAPTCHA Enterprise key for the hosted domain and register it in App Check | Phase 3 or 7 |
| H8 | If the secrets scan found leaked keys: rotate them | Right after Phase 0 |
| H9 | Make the repo public; confirm the license shows in About | Phase 7 |
| H10 | Record and upload the video to YouTube (public); submit on Devpost | Phase 7 |

## SECTION D — SUGGESTED SCHEDULE (IST)

| Dates | Phase |
|-------|-------|
| 14 Nov | Phase 0 |
| 15–16 Nov | Phase 1 |
| 17–20 Nov | Phase 2 |
| 21–22 Nov | Phase 3 |
| 23–26 Nov | Phase 4 |
| 27 Nov | Phase 5 only if ahead; otherwise skip |
| 27–28 Nov | Phase 6 |
| 29–30 Nov | Phase 7; freeze 30 Nov 18:00; submit the same evening |
| 1 Dec 03:30 | Hard deadline |

If a phase slips by more than a day, cut in this order: Phase 5, War Room Lite, Hindi, Google sign-in upgrade. Never cut the source badge, the Privacy Shield, the evaluation run, or the README sections.
