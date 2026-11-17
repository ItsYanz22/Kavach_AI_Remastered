/**
 * Kavach AI Remastered - Lexical URL Safety Analyzer
 * Phase 2 Task 7 — Pure-code lexical heuristics + On-device plain-language explanation
 *
 * ABSOLUTE RULES:
 *  - ZERO network lookups (no DNS, no HTTP fetch, no external reputation API).
 *  - ZERO reputation claims. Explicit disclaimer is always attached.
 */

import { UrlCheckResult, UrlLexicalFinding } from "./types";
import { FICTIONAL_BRANDS } from "@/data/fictionalBrands";

export const URL_DISCLAIMER =
  "Kavach analyzes URL lexical structure only. This is not a live reputation or domain registration lookup.";

const KNOWN_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "is.gd",
  "rb.gy",
  "cutt.ly",
  "shorturl.at",
  "ow.ly",
  "buff.ly",
  "rebrand.ly",
  "goo.gl",
  "safesim.link",
]);

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "buzz",
  "link",
  "work",
  "vip",
  "loan",
  "cfd",
  "gq",
  "tk",
  "ml",
  "ga",
  "cf",
  "country",
  "stream",
  "rest",
  "casa",
]);

const SENSITIVE_KEYWORDS = [
  "login",
  "verify",
  "secure",
  "update",
  "kyc",
  "bank",
  "account",
  "password",
  "pan",
  "aadhaar",
  "claim",
  "refund",
  "reward",
  "support",
  "helpdesk",
];

// Fictional brand roots to check for impersonation in subdomains
const BRAND_KEYS = Object.values(FICTIONAL_BRANDS).flatMap((b) => [
  b.name.toLowerCase().replace(/[\s-]+/g, ""),
  ...b.name.toLowerCase().split(/[\s-]+/).filter((word) => word.length >= 5),
]);

/**
 * Analyzes a URL purely through lexical structure.
 */
export function analyzeUrlLexical(rawUrl: string): {
  url: string;
  riskLevel: "safe" | "suspicious" | "scam";
  riskScore: number;
  findings: UrlLexicalFinding[];
} {
  const trimmed = rawUrl.trim();
  const urlString = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  const findings: UrlLexicalFinding[] = [];
  let score = 0;

  let parsed: URL;
  try {
    parsed = new URL(urlString);
  } catch (err) {
    findings.push({
      rule: "Malformed URL",
      severity: "danger",
      description: "The provided string cannot be parsed as a valid web URL format.",
    });
    return {
      url: rawUrl,
      riskLevel: "scam",
      riskScore: 90,
      findings,
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname.toLowerCase();

  // 1. Check for embedded credentials (user:pass@host)
  if (parsed.username || parsed.password) {
    findings.push({
      rule: "Embedded Credentials",
      severity: "danger",
      description:
        "URL contains embedded username or authentication credentials before the host, a common deception tactic.",
    });
    score += 40;
  }

  // 2. IP address host
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(hostname)) {
    findings.push({
      rule: "IP Address Hostname",
      severity: "danger",
      description:
        "The URL uses a raw IP address instead of a registered domain name, hiding the destination identity.",
    });
    score += 45;
  }

  // 3. Punycode & Lookalike IDN characters
  if (hostname.includes("xn--")) {
    findings.push({
      rule: "Punycode Encoding",
      severity: "danger",
      description:
        "Hostname uses Punycode (internationalized character encoding), often used for homograph lookalike spoofing.",
    });
    score += 40;
  }

  // Check for non-ASCII mixed script characters in hostname
  if (/[^\u0000-\u007F]/.test(hostname)) {
    findings.push({
      rule: "Mixed Script Homoglyphs",
      severity: "danger",
      description:
        "Hostname contains non-ASCII lookalike characters designed to resemble familiar English letters.",
    });
    score += 35;
  }

  // 4. Known URL Shorteners
  if (KNOWN_SHORTENERS.has(hostname)) {
    findings.push({
      rule: "URL Shortener",
      severity: "warn",
      description:
        "Uses a link-shortening service that conceals the ultimate landing destination from the user.",
    });
    score += 25;
  }

  // 5. Excessive subdomains
  const domainParts = hostname.split(".");
  if (domainParts.length > 4) {
    findings.push({
      rule: "Excessive Subdomains",
      severity: "warn",
      description: `URL contains ${domainParts.length - 2} subdomain levels, often used to push deceptive brand names into the viewable bar.`,
    });
    score += 20;
  }

  // 6. Suspicious TLD
  const tld = domainParts[domainParts.length - 1];
  if (SUSPICIOUS_TLDS.has(tld)) {
    findings.push({
      rule: "High-Risk Top-Level Domain",
      severity: "warn",
      description: `Domain uses top-level domain '.${tld}', statistically associated with disposable phishing campaigns.`,
    });
    score += 25;
  }

  // 7. Non-standard port
  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    findings.push({
      rule: "Non-Standard Port",
      severity: "warn",
      description: `URL connects to non-standard network port :${parsed.port} rather than standard HTTPS.`,
    });
    score += 15;
  }

  // 8. Brand name in subdomain or path (impersonation check)
  const fullText = hostname + pathname;
  for (const brand of BRAND_KEYS) {
    if (fullText.includes(brand)) {
      // Check if it's the actual primary domain or nested
      const secondLevel =
        domainParts.length >= 2
          ? domainParts.slice(-2).join(".")
          : hostname;

      if (!secondLevel.includes(brand)) {
        findings.push({
          rule: "Brand Name in Path/Subdomain",
          severity: "danger",
          description: `Organization name '${brand}' appears in the subdomain or path, but the root domain is '${secondLevel}'.`,
        });
        score += 35;
        break;
      }
    }
  }

  // 9. Sensitive keywords stacked in path
  let keywordHits = 0;
  for (const kw of SENSITIVE_KEYWORDS) {
    if (pathname.includes(kw)) keywordHits++;
  }
  if (keywordHits >= 2) {
    findings.push({
      rule: "High-Pressure Phishing Keywords",
      severity: "warn",
      description: `URL path chains sensitive urgency terms (${keywordHits} detected), characteristic of credential capture pages.`,
    });
    score += 20;
  }

  // Clamp score
  const finalScore = Math.min(100, Math.max(0, score));

  let riskLevel: "safe" | "suspicious" | "scam" = "safe";
  if (finalScore >= 60) {
    riskLevel = "scam";
  } else if (finalScore >= 25) {
    riskLevel = "suspicious";
  }

  if (findings.length === 0) {
    findings.push({
      rule: "Standard Domain Structure",
      severity: "info",
      description: "No deceptive lexical patterns, punycode spoofing, or shortener masking detected.",
    });
  }

  return {
    url: urlString,
    riskLevel,
    riskScore: finalScore,
    findings,
  };
}

/**
 * Full URL Check Task: Pure-code lexical analysis + on-device plain-language explanation.
 */
export async function executeUrlCheck(
  rawUrl: string,
  onDeviceModel?: any
): Promise<UrlCheckResult> {
  const lexical = analyzeUrlLexical(rawUrl);

  let plainExplanation = "";

  // Attempt on-device plain-language synthesis if local model provided
  if (onDeviceModel && typeof onDeviceModel.prompt === "function") {
    try {
      const prompt = `Synthesize a 2-sentence security advisory for this URL based on these lexical findings:\nURL: ${lexical.url}\nFindings: ${lexical.findings.map((f) => f.rule + ": " + f.description).join("; ")}\nKeep advice objective and concise.`;
      const aiResponse = await onDeviceModel.prompt(prompt);
      if (aiResponse && typeof aiResponse === "string") {
        plainExplanation = aiResponse.trim();
      }
    } catch (e) {
      // Fallback to deterministic explanation
    }
  }

  if (!plainExplanation) {
    if (lexical.riskLevel === "scam") {
      plainExplanation = `This URL exhibits structural deception indicators (${lexical.findings.map((f) => f.rule).join(", ")}). Avoid visiting or entering any financial credentials.`;
    } else if (lexical.riskLevel === "suspicious") {
      plainExplanation = `This URL exhibits non-standard routing features (${lexical.findings.map((f) => f.rule).join(", ")}). Exercise caution before interacting with this link.`;
    } else {
      plainExplanation =
        "The URL structure appears standard with no detected homoglyphs, IP hosting, or masking shorteners.";
    }
  }

  return {
    url: lexical.url,
    riskLevel: lexical.riskLevel,
    riskScore: lexical.riskScore,
    lexicalFindings: lexical.findings,
    plainExplanation,
    disclaimer: URL_DISCLAIMER,
  };
}
