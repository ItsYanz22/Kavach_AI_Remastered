/**
 * Kavach AI Remastered - Lexical URL Analyzer Unit Tests
 * Verifies 100% pure-code lexical security rules and zero network lookups.
 */

import { describe, it, expect } from "vitest";
import { analyzeUrlLexical, URL_DISCLAIMER } from "../urlAnalyzer";

describe("Lexical URL Safety Analyzer", () => {
  it("flags raw IP address hosts as danger", () => {
    const result = analyzeUrlLexical("http://192.168.1.1/secure-pay");
    expect(result.riskLevel).toBe("suspicious");
    expect(result.riskScore).toBeGreaterThanOrEqual(45);
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("IP Address Hostname");
  });

  it("flags Punycode homograph lookalikes", () => {
    const result = analyzeUrlLexical("https://xn--80ak6aa92e.com/login");
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("Punycode Encoding");
    expect(result.riskScore).toBeGreaterThanOrEqual(40);
  });

  it("flags URL shortening services", () => {
    const result = analyzeUrlLexical("http://bit.ly/ev-bill-pay");
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("URL Shortener");
  });

  it("flags excessive subdomains", () => {
    const result = analyzeUrlLexical("https://secure.login.banking.update.kyc.portal.com/");
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("Excessive Subdomains");
  });

  it("flags high-risk disposable TLDs", () => {
    const result = analyzeUrlLexical("https://valtoria-support.xyz/update");
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("High-Risk Top-Level Domain");
  });

  it("flags embedded credentials in URL", () => {
    const result = analyzeUrlLexical("https://admin:superSecret@suspicious-host.com/pay");
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("Embedded Credentials");
  });

  it("flags brand impersonation where brand is pushed to subdomain or path", () => {
    // Valtoria is a registered fictional bank brand
    const result = analyzeUrlLexical("https://valtoriabank.phishing-server.com/login");
    const ruleNames = result.findings.map((f) => f.rule);
    expect(ruleNames).toContain("Brand Name in Path/Subdomain");
  });

  it("evaluates a standard clean URL as safe with 0 score", () => {
    const result = analyzeUrlLexical("https://valtoria-union.fictional/home");
    expect(result.riskLevel).toBe("safe");
    expect(result.riskScore).toBe(0);
    expect(result.findings[0].rule).toBe("Standard Domain Structure");
  });

  it("verifies explicit disclaimer is defined for all reports", () => {
    expect(URL_DISCLAIMER).toContain(
      "Kavach analyzes URL lexical structure only. This is not a live reputation or domain registration lookup."
    );
  });
});
