/**
 * Phase 1 Temporary Hybrid Spike Page
 * Proves Firebase AI Logic hybrid inference (on-device vs in-cloud), App Check, and structured output.
 * Fully responsive across all resolutions, split-screen, DevTools, and mobile viewports.
 */

import React, { useState, useEffect } from "react";
import {
  getGenerativeModel,
  InferenceMode,
  Schema,
  InferenceSource,
} from "firebase/ai";
import { ai } from "@/ai/client";
import {
  checkOnDeviceAvailability,
  prepareDeviceModel,
  DeviceModelAvailability,
  DeviceDownloadProgress,
  isOnDevicePrepared,
} from "@/ai/deviceModel";
import { isFirebaseConfigured, firebaseConfig } from "@/lib/firebase";
import {
  Cpu,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  Info,
  ExternalLink,
  Zap,
  Key,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
} from "lucide-react";

// Structured Output Schema per Task 6 & Fact F11
const verdictSchema = Schema.object({
  properties: {
    riskLevel: Schema.enumString({
      enum: ["safe", "suspicious", "scam"],
      description: "Verdict of the analyzed message",
    }),
    scamType: Schema.string({
      description: "Classification of scam or normal communication",
    }),
    redFlags: Schema.array({
      items: Schema.string(),
      description: "Observed indicators of deception or threat",
    }),
    advice: Schema.string({
      description: "Recommended immediate protective response",
    }),
  },
});

export const SpikePage: React.FC = () => {
  const [inputText, setInputText] = useState(
    "URGENT: Your electricity connection with ElectroVardhan will be disconnected at 9:30 PM tonight due to unpaid bill of ₹2,840. Call our verification desk immediately: 9876543210 or pay at bit.ly/ev-bill-pay"
  );
  const [deviceStatus, setDeviceStatus] = useState<DeviceModelAvailability>("not_supported");
  const [downloadProgress, setDownloadProgress] = useState<DeviceDownloadProgress | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [showConfigGuide, setShowConfigGuide] = useState(!isFirebaseConfigured);

  // Execution state
  const [isRunning, setIsRunning] = useState(false);
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [resultSource, setResultSource] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [rawOutput, setRawOutput] = useState<string | null>(null);
  const [parsedVerdict, setParsedVerdict] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedDiagnostics, setCopiedDiagnostics] = useState(false);

  const getDiagnosticsJson = () => {
    const chromeMatch = navigator.userAgent.match(/Chrome\/([0-9.]+)/);
    const chromeVersion = chromeMatch ? chromeMatch[1] : navigator.userAgent;
    return {
      chromeVersion,
      promptApiAvailability: deviceStatus,
      firebaseSdkVersion: "13.3.0",
      firebaseConfigured: isFirebaseConfigured,
      projectId: firebaseConfig.projectId,
      appCheckInitialized: Boolean(appCheck),
      lastInferenceMode: activeMode,
      lastInferenceSource: resultSource,
      lastLatencyMs: elapsedMs,
      lastError: errorMsg,
      timestamp: new Date().toISOString(),
    };
  };

  const handleCopyDiagnostics = async () => {
    const diag = getDiagnosticsJson();
    try {
      await navigator.clipboard.writeText(JSON.stringify(diag, null, 2));
      setCopiedDiagnostics(true);
      setTimeout(() => setCopiedDiagnostics(false), 2500);
    } catch (e) {
      console.warn("Failed to copy diagnostics:", e);
    }
  };

  useEffect(() => {
    checkOnDeviceAvailability().then((status) => {
      setDeviceStatus(status);
    });
  }, []);

  const handlePrepare = async () => {
    setIsPreparing(true);
    setPrepareError(null);
    try {
      await prepareDeviceModel((progress) => {
        setDownloadProgress(progress);
      });
      const updatedStatus = await checkOnDeviceAvailability();
      setDeviceStatus(updatedStatus);
    } catch (err: any) {
      const message = err?.message || String(err);
      if (message.includes("no-api-key") || message.includes("apiKey")) {
        setPrepareError(
          "Firebase API Key placeholder detected. Set your Firebase Web API Key in frontend/.env to enable hybrid cloud services."
        );
      } else if (deviceStatus === "not_supported") {
        setPrepareError(
          "Chrome Prompt API is not active in this browser. To use on-device Gemini Nano, open desktop Chrome (version 139+) and enable chrome://flags/#prompt-api-for-gemini-nano-multimodal-input."
        );
      } else {
        setPrepareError(message);
      }
    } finally {
      setIsPreparing(false);
    }
  };

  const executeInference = async (mode: InferenceMode, isStructured: boolean) => {
    setIsRunning(true);
    setActiveMode(mode);
    setResultSource(null);
    setElapsedMs(null);
    setRawOutput(null);
    setParsedVerdict(null);
    setErrorMsg(null);

    // Friendly pre-check for cloud modes with placeholder keys
    const isCloudMode =
      mode === InferenceMode.ONLY_IN_CLOUD || mode === InferenceMode.PREFER_IN_CLOUD;
    const isPlaceholderKey =
      !isFirebaseConfigured ||
      firebaseConfig.apiKey === "AIzaSyDevPlaceholderKey123456789";

    if (isCloudMode && isPlaceholderKey && deviceStatus === "not_supported") {
      setIsRunning(false);
      setErrorMsg(
        `Cloud inference requires a real Firebase Web API Key.\n\n` +
          `How to configure:\n` +
          `1. Open frontend/.env in your project editor.\n` +
          `2. Replace VITE_FIREBASE_API_KEY with your key from Firebase Console > Project Settings > General > Your Apps (Web App).\n` +
          `3. Restart Vite: npm run dev`
      );
      return;
    }

    const startTime = performance.now();

    try {
      let model;

      if (isStructured) {
        // Fact F11: Both sides configured for structured output
        model = getGenerativeModel(ai, {
          mode,
          inCloudParams: {
            model: "gemini-3.5-flash-lite",
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema: verdictSchema,
            },
          },
          onDeviceParams: {
            promptOptions: {
              responseConstraint: verdictSchema,
            },
          },
        });
      } else {
        model = getGenerativeModel(ai, {
          mode,
          inCloudParams: {
            model: "gemini-3.5-flash-lite",
          },
        });
      }

      const prompt = isStructured
        ? `Analyze this message and return the structured scam evaluation:\n"${inputText}"`
        : `Classify if this message is a scam or safe, and explain why briefly:\n"${inputText}"`;

      const response = await model.generateContent(prompt);
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);

      setElapsedMs(duration);

      const source = response.response.inferenceSource;
      setResultSource(
        source === InferenceSource.ON_DEVICE
          ? "ON_DEVICE"
          : source === InferenceSource.IN_CLOUD
          ? "IN_CLOUD"
          : (source as string) || "UNKNOWN"
      );

      const text = response.response.text();
      setRawOutput(text);

      if (isStructured) {
        try {
          const parsed = JSON.parse(text);
          setParsedVerdict(parsed);
        } catch (jsonErr) {
          console.warn("Failed to parse structured JSON:", jsonErr);
          setParsedVerdict({ error: "Invalid JSON response", raw: text });
        }
      }
    } catch (err: any) {
      const endTime = performance.now();
      setElapsedMs(Math.round(endTime - startTime));
      const message = err?.message || String(err);
      console.error("[Spike] Inference error:", err);

      if (message.includes("API key not valid") || message.includes("403") || message.includes("no-api-key")) {
        setErrorMsg(
          `Firebase AI Key Error:\n${message}\n\n` +
            `Fix: Put your valid Firebase API key in frontend/.env and make sure Gemini Developer API or Vertex AI is enabled in your Google Cloud / Firebase console.`
        );
      } else if (mode === InferenceMode.ONLY_ON_DEVICE && deviceStatus === "not_supported") {
        setErrorMsg(
          `ONLY_ON_DEVICE failed as expected because on-device Gemini Nano is not active.\n\n` +
            `To enable on-device inference:\n` +
            `1. Open Google Chrome (v139+).\n` +
            `2. Go to chrome://flags/#prompt-api-for-gemini-nano-multimodal-input and enable it.\n` +
            `3. Relaunch Chrome and click "Prepare On-Device AI".`
        );
      } else {
        setErrorMsg(message);
      }
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-3 sm:p-6 md:p-8 font-sans w-full overflow-x-hidden">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="border-b border-slate-800/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-widest font-mono text-cyan-400 bg-cyan-950/80 px-2.5 py-0.5 rounded border border-cyan-800/80">
                  Phase 1 Technical Spike
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  #BuildHybridAI
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 text-white tracking-tight">
                Firebase AI Logic Hybrid Spike
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">
                Verifies Chrome Prompt API (Gemini Nano on-device), Firebase Cloud Fallback, and structured JSON.
              </p>
            </div>

            {/* Header Actions: Copy Diagnostics + Config Status */}
            <div className="shrink-0 flex items-center gap-2">
              <button
                id="copy-diagnostics-btn"
                onClick={handleCopyDiagnostics}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border bg-slate-900 border-cyan-800/80 text-cyan-300 hover:bg-slate-850 hover:border-cyan-500 transition"
                title="Copy environment and inference diagnostics JSON"
              >
                {copiedDiagnostics ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Copy Diagnostics</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowConfigGuide(!showConfigGuide)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition ${
                  isFirebaseConfigured
                    ? "bg-emerald-950/60 border-emerald-800 text-emerald-300 hover:bg-emerald-900/60"
                    : "bg-amber-950/60 border-amber-800 text-amber-300 hover:bg-amber-900/60"
                }`}
                title="Click to toggle Firebase setup instructions"
              >
                <Key className="h-3.5 w-3.5" />
                <span>
                  {isFirebaseConfigured ? "Firebase: Active" : "Firebase: Needs API Key"}
                </span>
                {showConfigGuide ? (
                  <ChevronUp className="h-3 w-3 ml-1" />
                ) : (
                  <ChevronDown className="h-3 w-3 ml-1" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Firebase Setup Guide (Collapsible) */}
        {showConfigGuide && (
          <div className="bg-gradient-to-br from-slate-900 to-amber-950/30 border border-amber-700/40 rounded-xl p-4 sm:p-5 space-y-3 transition-all">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                <Key className="h-4 w-4 shrink-0" />
                <span>Where to get your Firebase API Key:</span>
              </div>
              <button
                onClick={() => setShowConfigGuide(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded"
              >
                ✕ Close
              </button>
            </div>

            <ol className="text-xs sm:text-sm text-slate-300 space-y-2 list-decimal list-inside pl-1 leading-relaxed">
              <li>
                Open the{" "}
                <a
                  href="https://console.firebase.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline font-mono inline-flex items-center gap-1"
                >
                  Firebase Console <ExternalLink className="h-3 w-3 inline" />
                </a>{" "}
                and select (or create) your project.
              </li>
              <li>
                Click the <strong>Project Settings (gear ⚙️ icon)</strong> at the top left of the sidebar, then select the <strong>General</strong> tab.
              </li>
              <li>
                Scroll down to the <strong>"Your apps"</strong> section. If you don't have a Web app yet, click the Web icon <code>&lt;/&gt;</code> to register one (e.g., name it <code>Kavach AI</code>).
              </li>
              <li>
                Under <strong>"Firebase SDK snippet"</strong>, select <strong>"Config"</strong> to view your keys.
              </li>
              <li>
                Open the file <code className="text-amber-300 bg-black/40 px-1.5 py-0.5 rounded font-mono">frontend/.env</code> in your code editor and paste your keys:
                <pre className="mt-2 p-3 bg-black/60 rounded-lg text-xs font-mono text-cyan-300 overflow-x-auto border border-slate-800">
{`VITE_FIREBASE_API_KEY=AIzaSy...YourKeyHere
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef...`}
                </pre>
              </li>
              <li>Save the file and restart your Vite dev server: <code className="text-emerald-300 bg-black/40 px-1.5 py-0.5 rounded font-mono">npm run dev</code>.</li>
            </ol>
          </div>
        )}

        {/* Device Model Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-cyan-400 shrink-0" />
                  <span>On-Device Gemini Nano</span>
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-medium ${
                    deviceStatus === "readily" || isOnDevicePrepared()
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                      : deviceStatus === "downloadable"
                      ? "bg-amber-950 text-amber-400 border border-amber-800"
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}
                >
                  Status: {deviceStatus.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Requires Chrome 139+ with{" "}
                <code className="text-cyan-300 bg-slate-950 px-1 py-0.5 rounded border border-slate-800">
                  #prompt-api-for-gemini-nano-multimodal-input
                </code>{" "}
                enabled in <code>chrome://flags</code>.
              </p>
            </div>

            <button
              id="prepare-device-btn"
              onClick={handlePrepare}
              disabled={isPreparing}
              className="w-full sm:w-auto shrink-0 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-medium text-xs sm:text-sm rounded-lg transition shadow-md shadow-cyan-950 flex items-center justify-center gap-2"
            >
              <Zap className="h-4 w-4" />
              <span>{isPreparing ? "Preparing Model..." : "⚡ Prepare On-Device AI"}</span>
            </button>
          </div>

          {/* Progress Bar */}
          {downloadProgress && (
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Model Download Progress:</span>
                <span>{downloadProgress.percentage}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-500 h-full transition-all duration-300"
                  style={{ width: `${downloadProgress.percentage}%` }}
                />
              </div>
            </div>
          )}

          {prepareError && (
            <div className="text-xs font-mono text-rose-300 bg-rose-950/40 border border-rose-900/80 p-3 rounded-lg leading-relaxed whitespace-pre-line">
              {prepareError}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="test-input" className="block text-xs sm:text-sm font-medium text-slate-300">
              Input Message to Analyze
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setInputText(
                    "URGENT: Your electricity connection with ElectroVardhan will be disconnected at 9:30 PM tonight due to unpaid bill of ₹2,840. Call our verification desk immediately: 9876543210 or pay at bit.ly/ev-bill-pay"
                  )
                }
                className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 underline"
              >
                Standard Scam
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => {
                  const base =
                    "Alert: Account verification notice for account 4982. Please confirm your recent transaction of ₹45,000 to Apex Merchants. If this was not you, submit an immediate fraud dispute with transaction token #TRX-99482. ";
                  setInputText(base.repeat(45)); // ~1800 words / ~2200 tokens to test V5
                }}
                className="text-[11px] font-mono text-amber-400 hover:text-amber-300 underline"
                title="Loads >1500 tokens of text to test V5 context limit and fallback"
              >
                Large Input (&gt;1500 tokens for V5)
              </button>
            </div>
          </div>
          <textarea
            id="test-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={3}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 text-xs sm:text-sm font-mono text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-y"
            placeholder="Type or paste a message to test inference..."
          />
        </div>

        {/* Action Controls: 4 Modes + Structured Call */}
        <div className="space-y-3">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Execute Standard Text Generation (Select InferenceMode)
          </div>

          {/* Responsive 4-Column Grid: 1 col on mobile, 2 col on tablet/split, 4 col on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Mode 1 */}
            <button
              onClick={() => executeInference(InferenceMode.PREFER_ON_DEVICE, false)}
              disabled={isRunning}
              className="w-full min-w-0 p-3.5 bg-slate-900 hover:bg-slate-800/90 border border-cyan-800/60 hover:border-cyan-500 rounded-xl text-left flex flex-col justify-between transition-all group min-h-[82px]"
            >
              <div className="flex items-center justify-between w-full gap-1">
                <span className="font-mono font-bold text-xs text-cyan-300 truncate">
                  PREFER_ON_DEVICE
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60 shrink-0 font-mono">
                  Hybrid
                </span>
              </div>
              <div className="text-slate-400 text-xs mt-1.5 leading-tight">
                Local Nano first, cloud fallback if unavailable
              </div>
            </button>

            {/* Mode 2 */}
            <button
              onClick={() => executeInference(InferenceMode.ONLY_ON_DEVICE, false)}
              disabled={isRunning}
              className="w-full min-w-0 p-3.5 bg-slate-900 hover:bg-slate-800/90 border border-emerald-800/60 hover:border-emerald-500 rounded-xl text-left flex flex-col justify-between transition-all group min-h-[82px]"
            >
              <div className="flex items-center justify-between w-full gap-1">
                <span className="font-mono font-bold text-xs text-emerald-300 truncate">
                  ONLY_ON_DEVICE
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 shrink-0 font-mono">
                  Offline
                </span>
              </div>
              <div className="text-slate-400 text-xs mt-1.5 leading-tight">
                Strict offline device inference; throws if absent
              </div>
            </button>

            {/* Mode 3 */}
            <button
              onClick={() => executeInference(InferenceMode.PREFER_IN_CLOUD, false)}
              disabled={isRunning}
              className="w-full min-w-0 p-3.5 bg-slate-900 hover:bg-slate-800/90 border border-indigo-800/60 hover:border-indigo-500 rounded-xl text-left flex flex-col justify-between transition-all group min-h-[82px]"
            >
              <div className="flex items-center justify-between w-full gap-1">
                <span className="font-mono font-bold text-xs text-indigo-300 truncate">
                  PREFER_IN_CLOUD
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-800/60 shrink-0 font-mono">
                  Cloud+
                </span>
              </div>
              <div className="text-slate-400 text-xs mt-1.5 leading-tight">
                Cloud model first, device Nano fallback
              </div>
            </button>

            {/* Mode 4 */}
            <button
              onClick={() => executeInference(InferenceMode.ONLY_IN_CLOUD, false)}
              disabled={isRunning}
              className="w-full min-w-0 p-3.5 bg-slate-900 hover:bg-slate-800/90 border border-purple-800/60 hover:border-purple-500 rounded-xl text-left flex flex-col justify-between transition-all group min-h-[82px]"
            >
              <div className="flex items-center justify-between w-full gap-1">
                <span className="font-mono font-bold text-xs text-purple-300 truncate">
                  ONLY_IN_CLOUD
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-400 border border-purple-800/60 shrink-0 font-mono">
                  Cloud
                </span>
              </div>
              <div className="text-slate-400 text-xs mt-1.5 leading-tight">
                Direct Gemini 3.5 Flash Lite cloud model only
              </div>
            </button>
          </div>

          {/* Structured Output Button */}
          <div className="pt-1">
            <button
              onClick={() => executeInference(InferenceMode.PREFER_ON_DEVICE, true)}
              disabled={isRunning}
              className="w-full py-3 px-4 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-xs sm:text-sm transition shadow-lg shadow-cyan-950/40 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>🧪 Run Dual-Configured Structured Output Verdict (Task 6 Schema)</span>
            </button>
          </div>
        </div>

        {/* Results Area */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <h3 className="font-semibold text-white text-sm sm:text-base">Inference Result</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              {isRunning && (
                <span className="text-cyan-400 animate-pulse flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                  Running...
                </span>
              )}
              {resultSource && (
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold ${
                    resultSource === "ON_DEVICE"
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-700"
                      : "bg-blue-950 text-blue-400 border border-blue-700"
                  }`}
                >
                  Source: {resultSource}
                </span>
              )}
              {elapsedMs !== null && (
                <span className="text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                  Latency: {elapsedMs}ms
                </span>
              )}
            </div>
          </div>

          {errorMsg ? (
            <div className="bg-rose-950/40 border border-rose-800/80 rounded-lg p-3 sm:p-4 font-mono text-xs text-rose-300 whitespace-pre-wrap leading-relaxed break-words">
              <strong>Notice:</strong>
              <div className="mt-1">{errorMsg}</div>
            </div>
          ) : rawOutput ? (
            <div className="space-y-4 min-w-0">
              {/* Structured JSON display if available */}
              {parsedVerdict && !parsedVerdict.error && (
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 sm:p-4 space-y-3">
                  <div className="text-xs uppercase font-mono text-cyan-400 font-bold">
                    Validated JSON Verdict Schema:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400">Risk Level:</span>{" "}
                      <span
                        className={`font-bold uppercase ${
                          parsedVerdict.riskLevel === "scam"
                            ? "text-rose-400"
                            : parsedVerdict.riskLevel === "suspicious"
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {parsedVerdict.riskLevel}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Scam Type:</span>{" "}
                      <span className="text-white font-medium">{parsedVerdict.scamType}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs">Red Flags:</span>
                    <ul className="list-disc list-inside text-xs text-rose-300 mt-1 space-y-0.5">
                      {Array.isArray(parsedVerdict.redFlags) &&
                        parsedVerdict.redFlags.map((flag: string, idx: number) => (
                          <li key={idx} className="break-words">
                            {flag}
                          </li>
                        ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs">Advice:</span>
                    <p className="text-xs text-slate-200 mt-0.5 leading-relaxed break-words">
                      {parsedVerdict.advice}
                    </p>
                  </div>
                </div>
              )}

              {/* Raw Text Output */}
              <div className="min-w-0">
                <div className="text-xs font-mono text-slate-400 mb-1">Raw Output:</div>
                <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 sm:p-4 text-xs font-mono text-slate-200 whitespace-pre-wrap break-words overflow-x-auto max-w-full">
                  {rawOutput}
                </pre>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-xs sm:text-sm text-slate-500 font-mono">
              No inference run yet. Select an InferenceMode or run the structured verdict above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpikePage;
