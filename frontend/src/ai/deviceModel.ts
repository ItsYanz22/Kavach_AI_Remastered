/**
 * Chrome Prompt API & On-Device Model Manager for Kavach AI Remastered
 * Handles on-device availability detection and gesture-initiated model preparation.
 */

import { getGenerativeModel, InferenceMode, GenerativeModel } from "firebase/ai";
import { ai } from "@/ai/client";

export type DeviceModelAvailability =
  | "readily"
  | "downloadable"
  | "downloading"
  | "unavailable"
  | "not_supported";

export interface DeviceDownloadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

let activePreparingModel: GenerativeModel | null = null;
let isPrepared = false;

/**
 * Checks Chrome Prompt API availability on the user's browser.
 * Requires Chrome 139+ with prompt-api-for-gemini-nano-multimodal-input enabled.
 */
export async function checkOnDeviceAvailability(): Promise<DeviceModelAvailability> {
  if (typeof window === "undefined") {
    return "not_supported";
  }

  // Support both window.LanguageModel (Chrome 138+) and window.ai.languageModel
  const langModel =
    (window as any).LanguageModel ||
    (window as any).ai?.languageModel ||
    (self as any).ai?.languageModel;

  if (!langModel) {
    return "not_supported";
  }

  try {
    if (typeof langModel.availability === "function") {
      const status = await langModel.availability();
      switch (status) {
        case "readily":
        case "available":
          isPrepared = true;
          return "readily";
        case "after-download":
        case "downloadable":
          return "downloadable";
        case "downloading":
          return "downloading";
        case "no":
        case "unavailable":
        default:
          return "unavailable";
      }
    }

    if (typeof langModel.capabilities === "function") {
      const caps = await langModel.capabilities();
      switch (caps?.available) {
        case "readily":
        case "available":
          isPrepared = true;
          return "readily";
        case "after-download":
        case "downloadable":
          return "downloadable";
        case "no":
        default:
          return "unavailable";
      }
    }

    return "unavailable";
  } catch (err) {
    console.warn("[DeviceModel] Failed to query availability:", err);
    return "unavailable";
  }
}

/**
 * Prepares the on-device Gemini Nano model.
 * MUST be initiated by a user gesture (e.g., button click) per Fact F8.
 *
 * @param onProgress Callback receiving download percentage (0 to 100)
 */
export async function prepareDeviceModel(
  onProgress?: (progress: DeviceDownloadProgress) => void
): Promise<boolean> {
  try {
    console.info("[DeviceModel] Initializing on-device model preparation...");

    const model = getGenerativeModel(ai, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      inCloudParams: {
        model: "gemini-3.5-flash-lite",
      },
    });

    activePreparingModel = model;

    // Call initializeDeviceModel with download progress monitor
    await model.initializeDeviceModel((progressEvent: any) => {
      let loaded = 0;
      let total = 0;

      if (progressEvent && typeof progressEvent.loaded === "number") {
        loaded = progressEvent.loaded;
        total = progressEvent.total || loaded;
      } else if (typeof progressEvent === "number") {
        loaded = progressEvent;
        total = 100;
      }

      const percentage = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
      console.debug(`[DeviceModel] Download progress: ${percentage}% (${loaded}/${total})`);

      if (onProgress) {
        onProgress({ loaded, total, percentage });
      }
    });

    isPrepared = true;
    console.info("[DeviceModel] On-device model successfully initialized and ready.");
    return true;
  } catch (error) {
    console.error("[DeviceModel] Initialization error:", error);
    isPrepared = false;
    throw error;
  }
}

export function isOnDevicePrepared(): boolean {
  return isPrepared;
}
