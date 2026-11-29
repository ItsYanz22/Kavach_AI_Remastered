# Kavach AI Remastered — Devpost Submission Copy

## 📌 Elevator Pitch
**Kavach AI Remastered** is a zero-telemetry scam defense system that runs routine threat detection locally on your device via Chrome Gemini Nano, with privacy-shielded cloud fallback powered by Firebase AI Logic.

---

## 💡 Inspiration
India and global digital ecosystems are witnessing an unprecedented surge in coercive cyber frauds: Digital Arrest extortion, nighttime electricity cutoffs, UPI collect reversal traps, and fake bank KYC freeze notifications. 

Most existing cybersecurity tools require users to copy-paste their personal conversations, SMS texts, and bank notices to remote cloud servers. This presents an unacceptable paradox: **to defend your privacy, you must first surrender it**. 

We asked: *Why should an SMS message containing your financial details ever leave your device just to check if it's a scam?* With the advent of Chrome Gemini Nano and Firebase AI Logic, we realized scam defense can finally run directly on the user's silicon.

---

## ⚙️ What It Does
Kavach AI acts as a personal, privacy-first cybersecurity instrument panel:

1. **Scam Detector (Hybrid On-Device First):** Paste any SMS, WhatsApp forward, or email excerpt. In Chrome, the detection is computed locally via the Chrome Prompt API (`window.LanguageModel`) in under 150ms. Zero network packets are sent. Full scan history is stored in your browser's IndexedDB.
2. **Privacy Shield & Deep Analysis:** Before any threat is escalated to the cloud for deep playbook analysis, the Privacy Shield masks OTPs, PAN cards, Aadhaar IDs, and phone numbers with `[REDACTED_...]`. Users review the masked preview in a consent modal before transmission.
3. **URL Forensics (Zero Network Lookups):** Analyzes links for punycode lookalikes, suspicious TLDs, and excessive subdomains using a pure-code lexical engine without making network requests or leaking browsing history.
4. **Tactical War Room:** High-fidelity simulation console where users practice resisting coercive adversarial scripts from simulated attackers across verified fictional entities (Valtoria Bank, ElectroVardhan Power, ZentraRupee). Includes anti-repetition scenario rotation, countdown timers, interactive red-flag spotters (+20 XP), and deterministic terminal action resolutions (`Block`, `Report to 1930`).
5. **Security Learning Curriculum:** Curated, offline-first educational modules with dynamic on-device quiz generation.
6. **Defense Ledger & Account Sovereignty:** Complete data sovereignty controls allowing users to wipe local vaults or export cloud metadata.
7. **Chrome Extension (Manifest V3):** Right-click any text on the web to open the Kavach AI side panel for instant verification.

---

## 🛠️ How We Built It
- **Firebase AI Logic (`firebase/ai`):** Central to our hybrid design. We initialize `getAI()` with `GoogleAIBackend()` to interface with Gemini Developer API / Vertex AI models using strictly defined structured output schemas (`Schema.object`).
- **Chrome Gemini Nano (Prompt API):** Used via `window.LanguageModel` to run real-time natural language classification on user hardware.
- **Firebase App Check:** Integrated with ReCaptcha Enterprise (production) and Debug Tokens (localhost) to cryptographically safeguard our Firebase AI endpoints.
- **Firebase Remote Config:** Drives dynamic model parameters (`cloudModelName: "gemini-3.5-flash-lite"`), token budgets, and rollout flags without client rebuilds.
- **Cloud Firestore:** Subcollections store user rank, achievements, and scan **metadata only** (risk level, latency, timestamp). Security rules strictly deny writes containing raw message text or images.
- **Firebase Authentication:** Anonymous-first sign-in for frictionless entry, with seamless Google Account linking to persist progress.
- **Target Frontend Architecture:** Built in React, Vite, Tailwind CSS, with custom "Quiet Armor" tokens, self-hosted IBM Plex fonts, and single-family Phosphor icons.

---

## 🏆 Accomplishments That We're Proud Of
- **Empirical On-Device Benchmarking:** Achieved **90.0% accuracy with 134ms median latency** on Chrome Gemini Nano, with **0 false positives** across our 30-vector synthetic test set.
- **Zero-Telemetry Integrity:** Full message text never reaches Firestore or our cloud logs. The source badge (`[⚡ ON-DEVICE SILICON]` vs `[☁ CLOUD ENCLAVE]`) is driven directly by the model runtime result.
- **Complete Serverless Re-Architecture:** Rebuilt the entire legacy Python/Render stack into a 100% client-to-Firebase serverless application with zero cold starts.
- **Quiet Armor UI:** Zero style violations, WCAG AA contrast (24 token pairs verified), and 0 legacy warnings.

---

## 🔬 What We Learned
- Tuning structured output schemas for Chrome Gemini Nano requires concise system instructions to guarantee high JSON validity.
- Client-side token budgeting (`BudgetGuard`) is essential to prevent Prompt API context exhaustion on small on-device models.
- Layering pure-code lexical heuristics with LLM intelligence creates a faster, more resilient defense system than relying on language models alone.

---

## 🚀 What's Next for Kavach AI
- **On-Device Multimodal Screen Watcher:** Proactive visual warning when an active phishing link or remote-desktop app is opened on screen.
- **Regional Indian Language On-Device Models:** Fine-tuning lightweight quantized LoRAs for Hindi, Tamil, and Bengali scam dialect detection.
- **Decentralized Threat Intelligence:** Zero-knowledge cryptographic proof sharing for new phishing domain patterns.
