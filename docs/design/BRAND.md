# Kavach AI Remastered — Brand Identity & Guidelines

> **Provenance Note:** The official brand mark was generated with Google's Gemini image model (carries a SynthID digital watermark) and processed into production assets by `scripts/brand-assets.mjs`.

---

## 1. The Brand Mark

The Kavach mark represents **"Quiet Armor"**: a split shield with a solid defensive barrier on the left and disciplined, horizontal monitoring slats on the right. It symbolizes both impenetrable armor and continuous, structured surveillance of deceptive patterns.

### 1.1 Mark Specifications
* **Geometry:** Symmetrical 1010 × 1109 px shield mark centered on a 1287 × 1287 px canvas with 8% protective padding.
* **Aspect Ratio:** 1:1 square bounding container.
* **Primary Color:** Shield Cyan (`#50D8DF` / RGB `80, 216, 223`).
* **Source Asset:** [`design/logo-source/kavach-logo-original.png`](file:///f:/Code%20Playground/Google_Hacks_Projects/Firebase_Hackathon/Kavach_AI_Remastered/design/logo-source/kavach-logo-original.png) (2048 × 2048 px master).

---

## 2. Clear Space & Minimum Sizes

### 2.1 Clear Space
* The mark requires an inviolable clear space around it equal to **at least 20% of its display height** ($0.2H$).
* No text, icons, buttons, or border hairlines may infringe upon this protective perimeter.

### 2.2 Minimum Display Sizes
* **Digital Display (App Shell / Favicon):** Minimum size is **16 × 16 px**.
* **Navigation Lockup:** Recommended **28 px to 32 px**.
* **Hero / Splash Screen:** **112 px (Mobile)** to **160–220 px (Desktop)**.
* **Print / High-DPI Output:** Minimum **12 mm**.

---

## 3. Brand Colors

The Kavach color palette is strictly restrained to reinforce the "instrument panel" aesthetic:

| Token | Hex | RGB | Role / Usage |
|---|---|---|---|
| `--signal` | `#50D8DF` | `80, 216, 223` | **Primary Brand Accent.** Sampled directly from the shield mark. Used for the logo, interactive controls, focus rings, and `ON_DEVICE` badges. Contrast ratio on `--ink-0` is **11.59:1** (WCAG AAA). |
| `--ink-0` | `#07090C` | `7, 9, 12` | Deep page background. |
| `--ink-1` | `#0D1117` | `13, 17, 23` | Raised card surface. |
| `--ink-2` | `#131A22` | `19, 26, 34` | Overlays, inputs, and pressed states. |
| `--line` | `#1C2530` | `28, 37, 48` | Hairlines and 1px borders. Zero drop-shadows. |
| `--text-1` | `#E8EDF2` | `232, 237, 242` | Primary foreground text (contrast >15:1). |
| `--text-2` | `#9AA6B2` | `154, 166, 178` | Secondary labels and helper text (contrast >7.5:1). |
| `--safe` | `#4ADE80` | `74, 222, 128` | Verdict: Safe (semantic verdict and red-flag passes only). |
| `--warn` | `#F5B544` | `245, 181, 68` | Verdict: Suspicious. |
| `--threat` | `#FF5D5D` | `255, 93, 93` | Verdict: Scam / Danger. |
| `--cloud` | `#A99BFF` | `169, 155, 255` | `CLOUD` inference source badge & consent modal only. |

---

## 4. Typography Rules

* **Wordmark:** Rendered exclusively as **live text** in **IBM Plex Sans 600** (`font-semibold`) with `-0.02em` tracking. Never rasterize or extract letters from AI images.
* **Machine Voice / Technical Numerals:** **IBM Plex Mono** (400, 500) for verdicts, inference badges, telemetry, and security status.

---

## 5. Logo Lockup Usage

Use the `<Logo />` component from `@/components/kavach/Logo`:
```tsx
import { Logo } from "@/components/kavach/Logo";

// Shell Navigation
<Logo variant="lockup" size={32} />

// Hero Display
<Logo variant="mark" size={180} priority />
```

---

## 6. What NOT To Do

1. **DO NOT recolor the mark** in red, purple, green, or rainbow gradients. It is always shield cyan (`--signal`) on `--ink-0` or `--ink-1`.
2. **DO NOT apply outer glow, drop shadows, or neon blurs** to the mark.
3. **DO NOT skew, stretch, or rotate the mark**.
4. **DO NOT place the mark on light backgrounds**. Kavach is dark-theme only.
5. **DO NOT use emojis** as substitutes for the shield mark.
6. **DO NOT enclose the mark inside a heavy circular or colored badge container**. Let the shield silhouette breathe.
