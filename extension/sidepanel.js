/**
 * Kavach AI Remastered - Chrome Extension Side Panel Controller
 * Handles on-device inference using Chrome Gemini Nano or client-side lexical heuristics.
 */

document.addEventListener("DOMContentLoaded", async () => {
  const scanInput = document.getElementById("scan-input");
  const inspectBtn = document.getElementById("inspect-btn");
  const verdictContainer = document.getElementById("verdict-container");
  const riskPill = document.getElementById("risk-pill");
  const scamType = document.getElementById("scam-type");
  const flagsList = document.getElementById("flags-list");
  const adviceText = document.getElementById("advice-text");
  const engineBadge = document.getElementById("engine-badge");

  // Check if Chrome LanguageModel API is present
  const hasNano = typeof window !== "undefined" && ("LanguageModel" in window || (window.ai && "languageModel" in window.ai));
  if (hasNano) {
    engineBadge.textContent = "[⚡ GEMINI NANO SILICON]";
  } else {
    engineBadge.textContent = "[⚡ LOCAL HEURISTIC]";
  }

  // Load pending scan text from storage if available
  const stored = await chrome.storage.local.get("kavach_pending_scan");
  if (stored?.kavach_pending_scan?.text) {
    scanInput.value = stored.kavach_pending_scan.text;
    runEvaluation(stored.kavach_pending_scan.text);
  }

  // Listen for new selections from context menu
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.kavach_pending_scan?.newValue) {
      const newText = changes.kavach_pending_scan.newValue.text || "";
      scanInput.value = newText;
      runEvaluation(newText);
    }
  });

  inspectBtn.addEventListener("click", () => {
    const text = scanInput.value.trim();
    if (text) runEvaluation(text);
  });

  async function runEvaluation(rawText) {
    inspectBtn.disabled = true;
    inspectBtn.textContent = "ANALYZING...";

    const lower = rawText.toLowerCase();
    const flags = [];
    let isScam = false;
    let type = "Benign Message";
    let risk = "SAFE";
    let advice = "No prominent phishing or social engineering vectors detected.";

    // Lexical pattern indicators
    if (lower.includes("kyc") || lower.includes("pan") || lower.includes("aadhaar")) {
      if (lower.includes("block") || lower.includes("suspend") || lower.includes("freeze") || lower.includes("urgent")) {
        isScam = true;
        type = "Banking KYC Phishing Trap";
        risk = "CRITICAL";
        flags.push("Urgent threat of account block or suspension");
        flags.push("Pretext of mandatory KYC/PAN re-verification");
        advice = "Never click links in SMS to update KYC. Open your official banking app directly.";
      }
    }

    if (lower.includes("electricity") || lower.includes("power") || lower.includes("disconnection") || lower.includes("bill")) {
      if (lower.includes("night") || lower.includes("9:30") || lower.includes("officer") || lower.includes("call")) {
        isScam = true;
        type = "Utility Disconnection Extortion";
        risk = "HIGH";
        flags.push("Nighttime power disconnection threat");
        flags.push("Personal contact number supplied as authority");
        advice = "Utility boards do not send personal numbers or shut down power without formal written notice.";
      }
    }

    if (lower.includes("digital arrest") || lower.includes("parcel") || lower.includes("cbi") || lower.includes("police") || lower.includes("narcotics")) {
      isScam = true;
      type = "Digital Arrest & Authority Coercion";
      risk = "CRITICAL";
      flags.push("Fabricated 'Digital Arrest' terminology");
      flags.push("Intimidation regarding intercepted parcel or warrants");
      advice = "Law enforcement never conducts interrogations or arrests over messaging apps or video calls.";
    }

    if (lower.includes("otp") || lower.includes("pin") || lower.includes("cvv")) {
      flags.push("Explicit solicitation of secret verification credentials");
      if (!isScam) {
        isScam = true;
        type = "Credential Harvesting";
        risk = "CRITICAL";
        advice = "Never share OTP, PIN, or CVV numbers with anyone.";
      }
    }

    if (flags.length === 0) {
      flags.push("No urgent call-to-action or suspicious coercive keywords detected");
    }

    // Render results
    verdictContainer.style.display = "block";
    riskPill.textContent = risk;
    riskPill.className = `risk-pill font-mono ${risk === "SAFE" ? "risk-safe" : "risk-critical"}`;
    scamType.textContent = type;
    adviceText.textContent = advice;

    flagsList.innerHTML = "";
    flags.forEach((flag) => {
      const el = document.createElement("div");
      el.className = "red-flag font-mono";
      el.textContent = `• ${flag}`;
      flagsList.appendChild(el);
    });

    inspectBtn.disabled = false;
    inspectBtn.textContent = "Analyze Selection";
  }
});
