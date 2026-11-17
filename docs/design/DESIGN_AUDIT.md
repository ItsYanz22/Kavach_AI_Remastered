# Kavach AI Remastered — Frontend Design & Technical UI Audit (F0)

**Date:** 2026-11-17  
**Auditor:** Design Engineer, Kavach AI Remastered  
**Status:** Audit Complete — Awaiting Approval to Proceed to Phase F1  
**Target Design Direction:** "Quiet Armor"  

---

## 1. Master-Prompt Status & `src/ai/` Analysis

### 1.1 Verified Master-Prompt Phases in `PROGRESS.md`
A line-by-line review of `PROGRESS.md` reveals the exact implementation baseline:
* **Phase 0 — Diagnostic Audit:**
  * Tasks 0.1 through 0.9: **`VERIFIED`** (Repo map, baseline commit `a00b477`, AI call inventory, backend endpoint classification, feature inventory, secrets scan, compliance scan, routing design mapping, target architecture).
* **Phase 0.5 — Owner Decisions, Backend Logic Audit, New Repository:**
  * Tasks 0.5.1 through 0.5.5: **`VERIFIED`** (Owner decisions D1–D4, porting audits B1–B10, errata E1–E4, clean repo setup at `Kavach_AI_Remastered`, pre-hackathon baseline tagging, hackathon docs preservation).
* **Phase 1 — Foundation & Hybrid Spike:**
  * Task 1.1: **`VERIFIED`** (`hybrid-rebuild` branch created; `pre-hackathon-baseline` tagged).
  * Tasks 1.2 through 1.V: **`NOT STARTED`** (Spike code exists in `SpikePage.tsx` and `src/ai/client.ts` / `src/ai/deviceModel.ts` from initial commits, but formal verification V1–V5 is pending).
* **Phase 2 — Hybrid AI Core (The Router):**
  * Tasks 2.1 through 2.13: **`NOT STARTED`**.
* **Phase 3 — Firebase Product Layer:**
  * Tasks 3.1 through 3.7: **`NOT STARTED`**.
* **Phase 4 — Product & UI Redesign:**
  * Tasks 4.0 through 4.9: **`NOT STARTED`**.
* **Phase 5 & Phase 6 — Extension, Hardening, Eval, QA:**
  * Tasks 5.1 through 6.7: **`NOT STARTED`**.
* **Phase 7 — Submission Pack & Launch:**
  * Task 7.1: **`VERIFIED`** (Apache-2.0 License added and verified).
  * Tasks 7.2 through 7.8: **`NOT STARTED`**.

### 1.2 Confirmation of `src/ai/` Directory & Router Public API
* **Directory Existence:** `src/ai/` **EXISTS** at `frontend/src/ai/`.
* **Current Files in `src/ai/`:**
  1. `src/ai/client.ts`: Initializes Firebase AI Logic instance via `getAI(app, { backend: new GoogleAIBackend() })`.
  2. `src/ai/deviceModel.ts`: Implements Chrome Prompt API availability checks (`checkOnDeviceAvailability`), user-gesture download preparation (`prepareDeviceModel`), and preparation state (`isOnDevicePrepared`).
* **Router Status:** `src/ai/router.ts` is **NOT YET IMPLEMENTED** (Phase 2.1 is `NOT STARTED`).
* **Router Public Contract (Defined in Master Prompt §Phase 2.1):**
  * **Public Function:**
    ```typescript
    export async function runTask<T = any>(
      taskName: 'scamVerdictText' | 'scamVerdictImage' | 'deepAnalysis' | 'urlCheck' | 'warRoomChat' | 'learningQuiz' | 'learningFeedback',
      input: any,
      options?: { preferOnDevice?: boolean; signal?: AbortSignal }
    ): Promise<{
      data: T;
      inferenceSource: 'ON_DEVICE' | 'CLOUD' | 'LOCAL_HEURISTIC';
      latencyMs: number;
      redacted: boolean;
      fellBackReason?: string;
    }>;
    ```
  * **UI State Machine Events Exposing System Status:**
    * `idle`: System at rest, ambient field low-contrast (0.15 intensity, 30fps).
    * `preparing(progress: number)`: On-device Gemini Nano downloading (progress ring & percentage active).
    * `analysing`: Active inference running (Live Field converges, 1px `--signal` line sweeps input card).
    * `verdict(safe | suspicious | scam)`: Structured result arrived; trigger single verdict-color pulse, staged text decryption, risk meter count-up, red-flag highlight stagger.
    * `cloud-consent`: Fallback / deep analysis requires affirmative user review of redacted PII before cloud transmission.
    * `offline`: Network disconnected; on-device tasks remain active, cloud tasks disabled with flat grey indicator.
* **Binding Constraint:** The redesign will NOT invent mock AI schemas or reach around `src/ai/`. UI components will consume the state machine and typed contracts strictly through the public router interface.

---

## 2. Visual Asset Audit — Playwright Baseline Screenshots

All 11 routes were captured via automated headless Playwright execution against the Vite preview server at both desktop (`1440x900`) and mobile (`390x844`) viewports. The raw images are stored in `docs/design/before/`:

| Route | Purpose | Desktop (1440x900) | Mobile (390x844) |
|---|---|---|---|
| `/` | Landing / Hero Page | [home-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/home-1440x900.png) | [home-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/home-390x844.png) |
| `/spike` | Phase 1 Hybrid Spike | [spike-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/spike-1440x900.png) | [spike-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/spike-390x844.png) |
| `/login` | Auth Login Screen | [login-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/login-1440x900.png) | [login-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/login-390x844.png) |
| `/signup` | Auth Signup Screen | [signup-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/signup-1440x900.png) | [signup-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/signup-390x844.png) |
| `/war-room` | Live Simulation Room | [war-room-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/war-room-1440x900.png) | [war-room-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/war-room-390x844.png) |
| `/analysis` | Message Forensic Breakdown | [analysis-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/analysis-1440x900.png) | [analysis-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/analysis-390x844.png) |
| `/defense` | Action Recommendation List | [defense-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/defense-1440x900.png) | [defense-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/defense-390x844.png) |
| `/scam-detector` | Primary Detection Screen | [scam-detector-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/scam-detector-1440x900.png) | [scam-detector-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/scam-detector-390x844.png) |
| `/dashboard` | User XP & History | [dashboard-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/dashboard-1440x900.png) | [dashboard-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/dashboard-390x844.png) |
| `/learning` | Educational Modules | [learning-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/learning-1440x900.png) | [learning-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/learning-390x844.png) |
| `/404` | Not Found Route | [not-found-1440x900.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/not-found-1440x900.png) | [not-found-390x844.png](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/not-found-390x844.png) |

---

## 3. Frontend Token & Asset Inventory (Static Analysis)

An automated code parser was run across all TypeScript, TSX, CSS, and HTML files in `frontend/src/`. The results:

### 3.1 Distinct Token Counts
* **Distinct Color Declarations:** **135** (Hex, raw HSL/RGB, and Tailwind palette classes)
* **Distinct Font Classes / Declarations:** **8**
* **Distinct Icon Packages:** **1** (`lucide-react`, plus unstandardized inline SVGs)
* **Distinct Emojis Used as Icons:** **19**
* **Distinct Border Radii:** **12**
* **Distinct Shadows:** **8**
* **Distinct Gradients:** **41**
* **Distinct Animation / Transition Classes:** **20**

### 3.2 Inventory Breakdown with File Paths

#### A. Color System Chaos (135 distinct values)
* **Hardcoded Hex / HSL in CSS/Components:**
  * `index.css`: `hsl(222 47% 5%)`, `hsl(210 40% 92%)`, `hsl(142 71% 45%)`, `hsl(0 84% 60%)`, `hsl(45 93% 58%)`, `hsl(199 89% 48%)`, `hsla(222,47%,5%,0.95)`, `hsl(222 47% 7%)`, `hsl(222 47% 4%)`, `hsl(142 40% 12%)`.
  * `GlowCard.tsx`: `border-emerald-500/20`, `shadow-emerald-500/10`.
  * `CircularProgress.tsx`: `#ef4444`, `#22c55e`, `#eab308`.
  * `WarRoom.tsx`: `bg-emerald-950/60`, `text-emerald-400`, `border-emerald-800/40`, `text-red-400`, `bg-red-950/40`.
  * `DashboardPage.tsx`: `text-purple-400`, `bg-purple-950/30`, `text-cyan-400`, `bg-cyan-950/30`, `text-amber-400`, `bg-amber-950/30`.
  * `HomePage.tsx`: `from-emerald-500`, `to-cyan-500`, `from-purple-500`, `to-blue-500`, `text-emerald-400`.
* **Problem:** There is no single palette discipline. Greens, cyans, purples, ambers, and reds clash across adjacent cards.

#### B. Font Families (8 distinct definitions)
* External Google CDN `@import`:
  * `src/index.css` line 1: `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');`
* CSS definitions:
  * `body`: `'Space Grotesk', system-ui, sans-serif`
  * `code, .font-mono`: `'JetBrains Mono', monospace`
* Classes used: `font-sans`, `font-mono`, `font-normal`, `font-medium`, `font-semibold`, `font-bold`, `font-extrabold`.
* **Problem:** Relies on an unauthenticated external Google Fonts CDN network request. Violates the core offline-first requirement.

#### C. Icon Packages (1 package + ad-hoc inline SVGs)
* Package: `lucide-react` imported across 12 page and component files (`Search`, `AlertTriangle`, `ShieldCheck`, `Loader2`, `WifiOff`, `Cpu`, `Cloud`, `Zap`, `Key`, `ChevronDown`, `CheckCircle2`, `MessageSquare`, `BookOpen`, `Award`, `Terminal`, `Settings`).
* Ad-hoc inline SVG icons in `CircularProgress.tsx`, `index.html`, `index.css` (WhatsApp doodle data-URI).
* **Problem:** Phosphor Icons is missing; custom SVGs are not unified on a 24px grid with 1.5px stroke.

#### D. Emojis Used as Icons (19 distinct emojis)
* Direct emoji literals embedded in JSX:
  * `⚡` (`DashboardPage.tsx`, `HomePage.tsx`)
  * `🔴` (`WarRoom.tsx`, `DashboardPage.tsx`)
  * `💸` (`LearningModulesPage.tsx`, `DashboardPage.tsx`)
  * `⚠️` (`AnalysisPage.tsx`, `ScamDetector.tsx`)
  * `🚨` (`WarRoom.tsx`, `AlertOverlay.tsx`)
  * `📦` (`LearningModulesPage.tsx`)
  * `💼` (`LearningModulesPage.tsx`)
  * `🔍` (`HomePage.tsx`, `ScamDetector.tsx`)
  * `🛡️` (`AppSidebar.tsx`, `HomePage.tsx`)
  * `✅` (`LearningModulesPage.tsx`, `SpikePage.tsx`)
  * `📚` (`LearningModulesPage.tsx`)
  * `📖` (`LearningModulesPage.tsx`)
  * `✕` (`WarRoom.tsx`)
  * `⚙️` (`SettingsPage.tsx`)
  * `🧪` (`SpikePage.tsx`)
  * `🙈` (`DefensePage.tsx`)
  * `🚫` (`DefensePage.tsx`)
  * `👤` (`WarRoom.tsx`, `LoginPage.tsx`)
  * `🔒` (`HomePage.tsx`, `LoginPage.tsx`)
* **Problem:** Direct violation of master prompt: "No emoji used as icons". Cheapens interface aesthetics and breaks cross-platform rendering consistency.

#### E. Border Radii (12 distinct values)
* Values found: `rounded-none`, `rounded-sm`, `rounded`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-full`, `rounded-t`, `rounded-r`, `rounded-l`, `rounded-tl`.
* Examples:
  * Inputs: `rounded-xl` (`ScamDetector.tsx` line 82)
  * Buttons: `rounded-xl` (`ScamDetector.tsx` line 90) vs `rounded-md` (`components/ui/button.tsx`)
  * Cards: `rounded-2xl` (`HomePage.tsx` line 88) vs `rounded-lg` (`components/ui/card.tsx`) vs `rounded-xl` (`GlowCard.tsx` line 18)
  * System messages: `rounded-lg` (8px in `index.css` line 202)
* **Problem:** Inconsistent radii destroy the geometric rhythm. Target scale mandates exactly: 6px controls, 10px cards, 999px chips.

#### F. Shadows (8 distinct classes + heavy multi-layer box shadows)
* Tailwind shadow classes: `shadow-none`, `shadow-sm`, `shadow`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`, `shadow-cyan`.
* CSS custom glows in `index.css`:
  * `.glow-danger`: `box-shadow: 0 0 20px hsl(var(--glow-danger) / 0.3), 0 0 60px hsl(var(--glow-danger) / 0.1), inset 0 0 20px ...`
  * `.glow-safe`: `box-shadow: 0 0 20px hsl(var(--glow-safe) / 0.3), 0 0 60px ...`
  * `.glow-warning`: `box-shadow: 0 0 20px hsl(var(--glow-warning) / 0.3)...`
  * `.glow-cyber`: `box-shadow: 0 0 20px hsl(var(--glow-cyber) / 0.3)...`
  * `.alert-pulse-danger`: `box-shadow: 0 0 50px hsl(var(--danger) / 0.22)...`
* **Problem:** Muddy multi-layer drop shadows on dark backgrounds create high GPU fill-rate costs and an unprofessional "gamer/hacker template" look.

#### G. Gradients (41 distinct classes)
* Gradients across pages: `bg-gradient-to-r`, `bg-gradient-to-br`, `bg-gradient-to-b`, `from-emerald-500/10`, `to-cyan-500/10`, `from-purple-500/20`, `to-blue-500/20`, `from-red-500/10`, `to-amber-500/10`, `from-blue-600`, `to-indigo-600`.
* **Problem:** Gradient noise clashes with the Quiet Armor hairline aesthetic.

#### H. Animations & Transitions (20 distinct classes)
* Transitions: `transition-all duration-300`, `transition-colors duration-200`, `transition-transform duration-200`, `transition-opacity`.
* Custom keyframes in `index.css`:
  * `@keyframes scan`: 3s linear infinite sweep across viewport.
  * `@keyframes neon-flicker`: 3s infinite opacity flicker.
  * `@keyframes screen-shake`: 0.5s violent vibration.
  * `@keyframes screen-shake-subtle`: 0.4s linear infinite jitter.
  * `@keyframes border-pulse-danger`: 1s infinite pulsing box-shadow.
  * `@keyframes glitch-jitter`: 0.85s infinite text glitch.
* **Problem:** Multiple simultaneous infinite animation loops consume CPU/GPU cycles, cause visual fatigue, and violate the performance budget.

---

## 4. Component Inventory & Duplication Analysis

### 4.1 UI Primitives (`src/components/ui/`)
There are **49** files in `src/components/ui/`. An automated reference trace revealed:
* **Actually Used (15 components):** `badge`, `button`, `card`, `dialog`, `input`, `label`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `toast`, `toaster`, `toggle`, `tooltip`.
* **Completely Unused Shadcn Default Bloat (34 components):**
  `accordion`, `alert-dialog`, `alert`, `aspect-ratio`, `avatar`, `breadcrumb`, `calendar`, `carousel`, `chart`, `checkbox`, `collapsible`, `command`, `context-menu`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `slider`, `switch`, `table`, `tabs`, `textarea`, `toggle-group`, `use-toast`.

### 4.2 Application Components (`src/components/`)
* `AlertOverlay.tsx` (14.2 kB): Fullscreen modal with aggressive red glow and screen-shake effect.
* `AppLayout.tsx` (3.5 kB): Shell wrapper importing sidebar, navigation, and content container.
* `AppSidebar.tsx` (3.2 kB): Navigation sidebar with hardcoded green accents and Lucide icons.
* `ChatBubble.tsx` (2.1 kB): Standard message bubble component.
* `CircularProgress.tsx` (1.8 kB): Custom SVG animated radial progress.
* `ErrorBoundary.tsx` (3.0 kB): React error boundary with fallback UI.
* `GlowCard.tsx` (1.0 kB): Card wrapper adding neon green border and shadow glow.
* `NavLink.tsx` (0.7 kB): Router navigation link with active state classes.

### 4.3 Component Duplications & Conflicts
1. **Toast Notification System Duplication:** `App.tsx` simultaneously mounts both `Sonner` (`<Sonner />` from `sonner.tsx`) AND Radix Toaster (`<Toaster />` from `toaster.tsx`). Two competing notification systems are bundled and loaded.
2. **Card System Duplication:** `components/GlowCard.tsx` duplicates `components/ui/card.tsx` solely to inject custom inline neon box-shadows.
3. **Progress Bar Duplication:** `components/CircularProgress.tsx` exists alongside `components/ui/progress.tsx`, each implementing different radius and styling logic.
4. **Chat Bubble Duplication:** `pages/WarRoom.tsx` completely ignores `components/ChatBubble.tsx` and re-implements its own WhatsApp-style message bubbles using custom CSS classes (`wa-bubble-received`, `wa-bubble-sent`, `wa-tail-left`).

---

## 5. Ten Specific Flaws Giving the Current UI a "Generic AI Template" Look

1. **WhatsApp Brand Clone Interface in War Room**
   * *File:* `frontend/src/index.css` (lines 167–209), `frontend/src/pages/WarRoom.tsx` (lines 140–280)
   * *Screenshot:* [`docs/design/before/war-room-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/war-room-1440x900.png)
   * *Issue:* The War Room mimics the WhatsApp mobile app layout (dark olive green header `#128C7E`, SVG wallpaper background pattern, message bubbles with protruding speech tails). This violates the prompt's rule: *"No UI that imitates a real chat, bank or payment app."* It looks like an unauthorized mock rather than a professional security instrument.

2. **Aggressive Neon Hacker Glows & Muddy Box Shadows**
   * *File:* `frontend/src/index.css` (lines 79–114, 274–282), `frontend/src/components/GlowCard.tsx`
   * *Screenshot:* [`docs/design/before/home-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/home-1440x900.png)
   * *Issue:* Elements are wrapped in multi-layered, heavily saturated outer box shadows (`0 0 20px hsl(142 71% 45% / 0.3), 0 0 60px ...`). This is the classic hallmark of generic "cyberpunk/hacker" AI code generation templates and produces GPU compositing strain.

3. **Raw Unicode Emojis Used as Core UI Icons**
   * *File:* `frontend/src/pages/LearningModulesPage.tsx` (lines 34–85), `frontend/src/pages/DashboardPage.tsx` (lines 42–110)
   * *Screenshot:* [`docs/design/before/learning-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/learning-1440x900.png)
   * *Issue:* Category cards, statistics cards, and module badges display raw system emojis (⚡, 💸, 📦, 💼, 📚, 🛡️). Emojis render with clashing platform-dependent designs (Apple vs Windows Segoe UI Emoji) and lack consistent line weight or geometric precision.

4. **Restless Infinite Looping Animations & Violent Glitch Effects**
   * *File:* `frontend/src/index.css` (lines 129–154, 212–272)
   * *Screenshot:* [`docs/design/before/war-room-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/war-room-1440x900.png)
   * *Issue:* Continuous background scanlines (`animation: scan 3s linear infinite`), text flicker (`neon-flicker 3s`), subtle screen jitter (`screen-shake-subtle 0.4s infinite`), and text chromatic aberration (`glitch-jitter 0.85s`) shake the UI constantly. This violates the principle: *"Motion is constant but slow in the background, sharp and purposeful in the foreground. Nothing moves without a reason the user could name."*

5. **External Google Fonts CDN Link Breaking Offline Execution**
   * *File:* `frontend/src/index.css` (line 1)
   * *Screenshot:* [`docs/design/before/scam-detector-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/scam-detector-1440x900.png)
   * *Issue:* The application makes an unauthenticated HTTP request to `fonts.googleapis.com` for `Space Grotesk` and `JetBrains Mono`. When offline, this fails silently, delays first paint, and falls back to system fallback fonts, violating the offline-first mandate.

6. **Rainbow Dashboard with Competing Accent Colors**
   * *File:* `frontend/src/pages/DashboardPage.tsx` (lines 120–220), `frontend/src/pages/HomePage.tsx`
   * *Screenshot:* [`docs/design/before/dashboard-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/dashboard-1440x900.png)
   * *Issue:* Dashboard metric cards compete for attention with individual pastel tints: XP is purple (`text-purple-400 bg-purple-950/30`), Streak is amber (`text-amber-400`), Scans are cyan (`text-cyan-400`), Shield score is green. This destroys visual hierarchy and makes the dashboard look like a generic crypto dashboard template.

7. **Arbitrary, Mismatched Border Radii**
   * *File:* `frontend/src/pages/ScamDetector.tsx` (lines 82, 90), `frontend/src/components/GlowCard.tsx`
   * *Screenshot:* [`docs/design/before/scam-detector-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/scam-detector-1440x900.png)
   * *Issue:* The input textarea uses `rounded-xl`, action buttons use `rounded-xl`, cards use `rounded-2xl` or `rounded-lg`, and dialogs use `rounded-md`. There is no unifying rhythmic relationship between container corners and inner controls.

8. **Lack of Honest Hybrid Inference Source Attribution**
   * *File:* `frontend/src/pages/ScamDetector.tsx` (lines 45–65, 130–180)
   * *Screenshot:* [`docs/design/before/scam-detector-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/scam-detector-1440x900.png)
   * *Issue:* The verdict displays a binary green or red banner with confidence score, but contains NO source badge indicating whether Gemini Nano ran locally on-device or whether a cloud fallback was invoked. The user has no visibility into data privacy boundaries.

9. **Missing Pre-Cloud Redaction Consent Flow**
   * *File:* `frontend/src/pages/AnalysisPage.tsx` (lines 80–120)
   * *Screenshot:* [`docs/design/before/analysis-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/analysis-1440x900.png)
   * *Issue:* When deep analysis or cloud breakdown is triggered, the UI provides no modal displaying the masked/redacted PII (phones, accounts, OTPs) to the user. It sends data silently, directly contradicting Hackathon Fact F4 and the master prompt.

10. **Monolithic Entry Chunk Degrades Performance**
    * *File:* `frontend/src/App.tsx` (lines 8–18)
    * *Screenshot:* [`docs/design/before/home-1440x900.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/docs/design/before/home-1440x900.png)
    * *Issue:* All 11 pages and their heavy subtrees are statically imported into `App.tsx`. Vite outputs a single `687.73 kB` JS bundle, triggering warnings and holding Scam Detector's initial performance score down to 86.

---

## 6. Baseline Performance & Bundle Metrics

### 6.1 Production Bundle Size (Vite 5.4 Production Build)
Measurements taken from clean `npm run build`:
* `dist/index.html`: **0.98 kB** (gzip: **0.44 kB**)
* `dist/assets/index-DnBpQWEl.css`: **85.06 kB** (gzip: **14.91 kB**)
* `dist/assets/index-wYU4JYFT.js`: **687.73 kB** (gzip: **198.83 kB**)
* *Vite Warning:* `(!) Some chunks are larger than 500 kB after minification.`
* *Diagnosis:* Zero route-level code splitting. Unused Radix/shadcn primitives and Recharts components are bundled into the initial payload.

### 6.2 Lighthouse Baseline Audit (Desktop Preset, Production Preview)
Executed using Google Lighthouse v13.6.0 with Chrome Headless against `http://localhost:4173`:

| Target Screen | Performance Score | Accessibility Score | First Contentful Paint | Largest Contentful Paint | Total Blocking Time | CLS |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Scam Detector (`/scam-detector`)** | **86** *(Target: ≥90)* | **100** *(Target: ≥95)* | 0.9 s | 1.3 s | 0 ms | 0.000 |
| **War Room (`/war-room`)** | **96** | **94** *(Target: ≥95)* | 0.8 s | 1.1 s | 0 ms | 0.004 |
| **Home (`/`)** | **96** | **96** | 0.8 s | 1.3 s | 0 ms | 0.001 |

#### Root Cause Analysis of Target Deficits
* **Scam Detector Performance (86 < 90):** Render-blocking CSS `@import` for Google Fonts over the network combined with monolithic JS parsing penalty (687 kB).
* **War Room Accessibility (94 < 95):** Low-contrast text in custom WhatsApp message bubbles (`wa-bubble-received`, `wa-system-msg`), missing ARIA labels on custom send button, and unlabelled chat input field.

---

## 7. Architectural Mapping: Existing to Target Architecture

| Existing File / Screen / Component | Target Destination in Quiet Armor Architecture | Action | Technical Rationale |
|---|---|:---:|---|
| **Screens & Routes** | | | |
| `src/pages/HomePage.tsx` | `src/features/home/HomeScreen.tsx` | **Rebuild** | Replace generic hero and feature cards with Quiet Armor dark instrument panel; embed persistent StatusChip and custom logo image. |
| `src/pages/ScamDetector.tsx` | `src/features/detector/DetectorScreen.tsx` | **Rebuild** | Integrate scan sweep line, staged verdict assembly (decrypted verdict, risk meter count-up, red-flag highlight stagger), and source badge (`ON_DEVICE` vs `CLOUD`). |
| `src/pages/WarRoom.tsx` | `src/features/war-room/WarRoomScreen.tsx` | **Rebuild** | Strip out WhatsApp clone completely. Build cyber tactical simulation console with machine-typed output, countdown timer, and live red-flag spotting checklist. |
| `src/pages/LearningModulesPage.tsx` | `src/features/learning/LearningScreen.tsx` | **Rebuild** | Eliminate emojis; implement clean category selector, structured lesson reader, and dynamic on-device quiz generator with instant feedback. |
| `src/pages/DashboardPage.tsx` | `src/features/progress/ProgressScreen.tsx` | **Rebuild** | Replace rainbow cards with Quiet Armor XP count-up, security level bar, and local metadata scan archive. |
| `src/pages/AnalysisPage.tsx` | `src/features/detector/parts/RedactionPreview.tsx` | **Delete / Merge** | Redundant legacy page from old backend. Merge forensic highlight span viewer directly into Scam Detector result card. |
| `src/pages/DefensePage.tsx` | `src/features/detector/parts/SafeActionList.tsx` | **Delete / Merge** | Redundant legacy page. Merge actionable defense checklist into the Scam Detector verdict card. |
| `src/pages/LoginPage.tsx` & `SignupPage.tsx` | `src/features/auth/AuthModal.tsx` | **Rebuild** | Rebuild into minimal anonymous-first auth modal with optional Google account linking; hairlines only. |
| `src/pages/SpikePage.tsx` | `src/features/spike/SpikeScreen.tsx` | **Keep / Restyle** | Retain temporary test page for Phase 1 verification; restyle to `--ink` tokens until decommissioned in Phase 4.9. |
| `src/pages/NotFound.tsx` | `src/app/NotFound.tsx` | **Restyle** | Minimalist monospace diagnostic screen (`404_NOT_FOUND`) with link back to dashboard. |
| `src/pages/Index.tsx` | — | **Delete** | Dead 123-byte legacy re-export stub. |
| **Shell & Layout Components** | | | |
| `src/components/AppLayout.tsx` | `src/app/AppShell.tsx` | **Rebuild** | Host reactive `LiveField` ambient canvas background, top navigation bar, persistent `StatusChip`, and route transitions. |
| `src/components/AppSidebar.tsx` | — | **Delete** | 23 kB unused shadcn sidebar implementation. Target architecture uses top instrument bar with shared layout tab indicator. |
| `src/components/NavLink.tsx` | `src/app/NavTab.tsx` | **Delete & Replace** | Replace with animated navigation tab utilizing Framer Motion `layoutId`. |
| `src/components/GlowCard.tsx` | — | **Delete** | Banned: neon glow box shadows violate design rules. Replaced by standard hairline card. |
| `src/components/ChatBubble.tsx` | `src/features/war-room/parts/TerminalMessage.tsx` | **Delete & Replace** | Replaced by machine-monospace typed message blocks. |
| `src/components/CircularProgress.tsx` | `src/components/kavach/RiskMeter.tsx` | **Rebuild** | Rebuilt into high-precision SVG gauge with monospace numeric count-up. |
| `src/components/AlertOverlay.tsx` | `src/components/kavach/RedactionModal.tsx` | **Delete & Replace** | Replaced by Quiet Armor pre-cloud redaction consent modal. |
| `src/components/ErrorBoundary.tsx` | `src/app/ErrorBoundary.tsx` | **Keep & Restyle** | Retain error boundary; restyle fallback view to `--ink-1` with monospace stack trace. |
| **UI Primitives (`src/components/ui/`)** | | | |
| `badge`, `button`, `card`, `dialog`, `input`, `label`, `progress`, `separator`, `sheet`, `skeleton`, `sonner`, `toast`, `toaster`, `toggle`, `tooltip` (15 items) | `src/components/ui/*` | **Restyle** | Restyle to Quiet Armor tokens: 1px `--line` borders, `--signal` focus rings, zero box shadows, 6px/10px radii. |
| 34 unused shadcn primitives (`accordion`, `alert-dialog`, `carousel`, `chart`, `drawer`, `menubar`, `select`, etc.) | — | **Delete** | Purge completely to eliminate bundle bloat. |

---

## 8. Gate Readiness

* **Zero Source Files Modified:** No files in `src/`, `public/`, or configuration were changed during F0.
* **Audit Document:** Written solely to `docs/design/DESIGN_AUDIT.md`.
* **Playwright Evidence:** 22 before screenshots captured across 11 routes and 2 viewports in `docs/design/before/`.
* **Lighthouse & Bundle Baselines:** Verified and recorded with exact values.

**Gate Condition:** Approved with errata recorded in Section 9 below.

---

## 9. Errata (F1 Corrections)

* **A1. Router Contract Proposal:** The signature in Section 1.2 is explicitly a **proposal for Phase 2**. The master prompt did not define `'LOCAL_HEURISTIC'`, the `preferOnDevice` option, or the motion tuning values (`0.15 intensity, 30fps idle`). No UI code may depend on this signature until Phase 2 formally defines and verifies the real router contract.
* **A2. Navigation Pattern:** Section 7's mention of a "top instrument bar" is superseded by the F4 navigation brief (desktop left rail, mobile bottom dock). The final pattern is decided in F4 with screenshots; the navigation structure is not deleted in F1.
* **A3. Sidebar Usage Resolution:** Resolving the apparent contradiction between 4.1, 4.2, and 7:
  * `src/components/ui/sidebar.tsx` (23.5 kB) is the underlying Radix-based shadcn sidebar primitive.
  * `src/components/AppSidebar.tsx` (3.3 kB) is the product component importing and using `ui/sidebar.tsx`.
  * `src/components/AppLayout.tsx` imports both `SidebarProvider, SidebarTrigger` from `ui/sidebar` and renders `<AppSidebar />`.
  * Grep confirms both are actively wired and loaded in `AppLayout.tsx`. Neither will be deleted on a guess; navigation refactoring is deferred to F4.
* **A4. Unused Primitives Retention:** `textarea`, `tabs`, `progress`, and `switch` are NOT deleted. F1 restyles `textarea`, `tabs`, and `progress`; `switch` is retained for Settings in F6. Only unused primitives with zero imports will be deleted after verified clean builds.
* **A5. AlertOverlay Correction:** `AlertOverlay.tsx` is the War Room "you got scammed" moment, NOT a redaction dialog. Its replacement is the War Room end-of-round debrief in F6. The architectural mapping in Section 7 is corrected accordingly.
* **A6. SpikePage Exclusion:** `SpikePage.tsx` receives no design rework. It is excluded from style checks and will be safely decommissioned in Phase F7 / Phase 4.9.
* **A7. Flaw 9 Citation Correction:** The requirement for the pre-cloud redaction consent modal originates from the master prompt's hybrid routing design and the redesign brief, not Fact F4.
* **A8. Lighthouse Verification Standard:** Lighthouse will be re-run in F7 using identical configuration: Lighthouse v13.6.0, Desktop preset, on `localhost:4173` via Vite preview, enabling direct 1:1 before/after comparison.

