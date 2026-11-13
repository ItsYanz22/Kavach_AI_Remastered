/**
 * Phase 1 Temporary Hybrid Spike Page
 * Proves Firebase AI Logic hybrid inference (on-device vs in-cloud), App Check, and structured output.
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
import { isFirebaseConfigured } from "@/lib/firebase";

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

  // Execution state
  const [isRunning, setIsRunning] = useState(false);
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [resultSource, setResultSource] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [rawOutput, setRawOutput] = useState<string | null>(null);
  const [parsedVerdict, setParsedVerdict] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      setPrepareError(err?.message || "Failed to initialize device model");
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
      setErrorMsg(message);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-slate-800 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-widest font-mono text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-800">
                Phase 1 Technical Spike
              </span>
              <h1 className="text-3xl font-extrabold mt-3 text-white">
                Firebase AI Logic Hybrid Inference Spike
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Verifies Chrome Prompt API (Gemini Nano on-device), App Check, and Cloud Fallback.
              </p>
            </div>
            <div className="text-right text-xs text-slate-400 font-mono">
              Firebase Config:{" "}
              {isFirebaseConfigured ? (
                <span className="text-emerald-400 font-semibold">Active</span>
              ) : (
                <span className="text-amber-400 font-semibold">Placeholder (.env needed)</span>
              )}
            </div>
          </div>
        </div>

        {/* Device Model Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <span>🖥️ On-Device Gemini Nano</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-mono font-medium ${
                    deviceStatus === "readily" || isOnDevicePrepared()
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                      : deviceStatus === "downloadable"
                      ? "bg-amber-950 text-amber-400 border border-amber-800"
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}
                >
                  Status: {deviceStatus.toUpperCase()}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Requires Chrome 139+ with{" "}
                <code className="text-cyan-300">#prompt-api-for-gemini-nano-multimodal-input</code>.
              </p>
            </div>

            <button
              id="prepare-device-btn"
              onClick={handlePrepare}
              disabled={isPreparing}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-medium text-sm rounded-lg transition shadow-md shadow-cyan-950 flex items-center gap-2"
            >
              {isPreparing ? "Preparing Model..." : "⚡ Prepare On-Device AI"}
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
            <div className="text-xs font-mono text-rose-400 bg-rose-950/40 border border-rose-900 p-2.5 rounded">
              Preparation Notice: {prepareError}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="space-y-3">
          <label htmlFor="test-input" className="block text-sm font-medium text-slate-300">
            Input Message to Analyze
          </label>
          <textarea
            id="test-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={4}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm font-mono text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-y"
            placeholder="Type or paste a message to test inference..."
          />
        </div>

        {/* Action Controls: 4 Modes + Structured Call */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Execute Standard Text Generation (Select InferenceMode)
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => executeInference(InferenceMode.PREFER_ON_DEVICE, false)}
              disabled={isRunning}
              className="p-3 bg-slate-900 hover:bg-slate-800 border border-cyan-800/60 hover:border-cyan-500 text-cyan-300 rounded-lg text-xs font-mono font-medium transition text-left"
            >
              <div className="font-bold text-sm">PREFER_ON_DEVICE</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Local first, cloud fallback</div>
            </button>

            <button
              onClick={() => executeInference(InferenceMode.ONLY_ON_DEVICE, false)}
              disabled={isRunning}
              className="p-3 bg-slate-900 hover:bg-slate-800 border border-emerald-800/60 hover:border-emerald-500 text-emerald-300 rounded-lg text-xs font-mono font-medium transition text-left"
            >
              <div className="font-bold text-sm">ONLY_ON_DEVICE</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Offline-only; throws if absent</div>
            </button>

            <button
              onClick={() => executeInference(InferenceMode.PREFER_IN_CLOUD, false)}
              disabled={isRunning}
              className="p-3 bg-slate-900 hover:bg-slate-800 border border-indigo-800/60 hover:border-indigo-500 text-indigo-300 rounded-lg text-xs font-mono font-medium transition text-left"
            >
              <div className="font-bold text-sm">PREFER_IN_CLOUD</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Cloud first, device fallback</div>
            </button>

            <button
              onClick={() => executeInference(InferenceMode.ONLY_IN_CLOUD, false)}
              disabled={isRunning}
              className="p-3 bg-slate-900 hover:bg-slate-800 border border-purple-800/60 hover:border-purple-500 text-purple-300 rounded-lg text-xs font-mono font-medium transition text-left"
            >
              <div className="font-bold text-sm">ONLY_IN_CLOUD</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Gemini 3.5 Flash Lite only</div>
            </button>
          </div>

          {/* Structured Output Button */}
          <div className="pt-2">
            <button
              onClick={() => executeInference(InferenceMode.PREFER_ON_DEVICE, true)}
              disabled={isRunning}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-lg text-sm transition shadow-lg flex items-center justify-center gap-2"
            >
              <span>🧪 Run Structured Output Verdict (Task 6 Schema)</span>
            </button>
          </div>
        </div>

        {/* Results Area */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-semibold text-white">Inference Result</h3>
            <div className="flex items-center gap-3 text-xs font-mono">
              {isRunning && <span className="text-cyan-400 animate-pulse">Running inference...</span>}
              {resultSource && (
                <span
                  className={`px-2.5 py-1 rounded font-bold ${
                    resultSource === "ON_DEVICE"
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-700"
                      : "bg-blue-950 text-blue-400 border border-blue-700"
                  }`}
                >
                  Source: {resultSource}
                </span>
              )}
              {elapsedMs !== null && (
                <span className="text-slate-400 bg-slate-800 px-2 py-1 rounded">
                  Latency: {elapsedMs}ms
                </span>
              )}
            </div>
          </div>

          {errorMsg ? (
            <div className="bg-rose-950/40 border border-rose-800/80 rounded-lg p-4 font-mono text-xs text-rose-300 whitespace-pre-wrap">
              <strong>Error Encountered:</strong>
              <div className="mt-1">{errorMsg}</div>
            </div>
          ) : rawOutput ? (
            <div className="space-y-4">
              {/* Structured JSON display if available */}
              {parsedVerdict && !parsedVerdict.error && (
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
                  <div className="text-xs uppercase font-mono text-cyan-400 font-bold">
                    Validated JSON Verdict Schema:
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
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
                          <li key={idx}>{flag}</li>
                        ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs">Advice:</span>
                    <p className="text-xs text-slate-200 mt-0.5">{parsedVerdict.advice}</p>
                  </div>
                </div>
              )}

              {/* Raw Text Output */}
              <div>
                <div className="text-xs font-mono text-slate-400 mb-1">Raw Output:</div>
                <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 text-xs font-mono text-slate-200 whitespace-pre-wrap overflow-x-auto">
                  {rawOutput}
                </pre>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-slate-500 font-mono">
              No inference run yet. Select an InferenceMode or run the structured verdict above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpikePage;
