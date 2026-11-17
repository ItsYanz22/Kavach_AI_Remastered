import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1120px" },
    },
    extend: {
      fontFamily: {
        sans: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
        devanagari: ["'IBM Plex Sans Devanagari'", "'IBM Plex Sans'", "sans-serif"],
      },
      colors: {
        // Quiet Armor System Tokens
        "ink-0": "var(--ink-0)",
        "ink-1": "var(--ink-1)",
        "ink-2": "var(--ink-2)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        "line-active": "var(--line-active)",
        "text-1": "var(--text-1)",
        "text-2": "var(--text-2)",
        "text-3": "var(--text-3)",
        signal: "var(--signal)",
        "signal-dim": "var(--signal-dim)",
        "signal-border": "var(--signal-border)",
        safe: "var(--safe)",
        "safe-dim": "var(--safe-dim)",
        "safe-border": "var(--safe-border)",
        warn: "var(--warn)",
        "warn-dim": "var(--warn-dim)",
        "warn-border": "var(--warn-border)",
        threat: "var(--threat)",
        "threat-dim": "var(--threat-dim)",
        "threat-border": "var(--threat-border)",
        cloud: "var(--cloud)",
        "cloud-dim": "var(--cloud-dim)",
        "cloud-border": "var(--cloud-border)",

        // Shadcn backward-compatible mapping (aliased to tokens in tokens.css)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        danger: {
          DEFAULT: "var(--threat)",
          foreground: "var(--ink-0)",
        },
        warning: {
          DEFAULT: "var(--warn)",
          foreground: "var(--ink-0)",
        },
        cyber: {
          DEFAULT: "var(--signal)",
        },
        sidebar: {
          DEFAULT: "var(--ink-0)",
          foreground: "var(--text-2)",
          primary: "var(--signal)",
          "primary-foreground": "var(--ink-0)",
          accent: "var(--ink-1)",
          "accent-foreground": "var(--text-1)",
          border: "var(--line)",
          ring: "var(--signal)",
        },
      },
      borderRadius: {
        control: "6px",
        card: "10px",
        chip: "999px",
        sm: "6px",
        md: "6px",
        lg: "10px",
        xl: "10px",
        "2xl": "10px",
        full: "999px",
        6: "6px",
        10: "10px",
        999: "999px",
      },
      maxWidth: {
        content: "1120px",
        reading: "68ch",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s cubic-bezier(0.2, 0, 0, 1)",
        "accordion-up": "accordion-up 0.2s cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
