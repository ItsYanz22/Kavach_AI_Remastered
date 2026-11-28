/**
 * Kavach AI Remastered - Firebase Remote Config Module
 * Phase 3 Task 4 — Dynamic feature flags and model parameters with resilient in-app defaults.
 */

import { fetchAndActivate, getValue } from "firebase/remote-config";
import { remoteConfig } from "./firebase";

export interface KavachRemoteConfig {
  cloudModelName: string;
  onDeviceBudgetThreshold: number;
  featureDeepAnalysis: boolean;
  featureWarRoomLite: boolean;
  featureHindiRouting: boolean;
  minSupportedAppVersion: string;
}

export const REMOTE_CONFIG_DEFAULTS: KavachRemoteConfig = {
  cloudModelName: "gemini-3.5-flash-lite",
  onDeviceBudgetThreshold: 1500,
  featureDeepAnalysis: true,
  featureWarRoomLite: false,
  featureHindiRouting: true,
  minSupportedAppVersion: "1.0.0",
};

let currentConfig: KavachRemoteConfig = { ...REMOTE_CONFIG_DEFAULTS };
let isInitialized = false;

/**
 * Initializes Remote Config with in-app defaults and attempts to fetch active values.
 * Gracefully degrades to in-app defaults if offline, rate limited, or fetch fails.
 */
export async function initializeRemoteConfig(): Promise<KavachRemoteConfig> {
  if (!remoteConfig || typeof window === "undefined") {
    return currentConfig;
  }

  try {
    // 1. Set in-app fallback defaults
    remoteConfig.defaultConfig = {
      cloud_model_name: REMOTE_CONFIG_DEFAULTS.cloudModelName,
      on_device_budget_threshold: REMOTE_CONFIG_DEFAULTS.onDeviceBudgetThreshold,
      feature_deep_analysis: REMOTE_CONFIG_DEFAULTS.featureDeepAnalysis,
      feature_war_room_lite: REMOTE_CONFIG_DEFAULTS.featureWarRoomLite,
      feature_hindi_routing: REMOTE_CONFIG_DEFAULTS.featureHindiRouting,
      min_supported_app_version: REMOTE_CONFIG_DEFAULTS.minSupportedAppVersion,
    };

    // 2. Set developer fetch settings
    remoteConfig.settings = {
      minimumFetchIntervalMillis: import.meta.env.DEV ? 0 : 3600000, // 0 in dev, 1 hr in prod
      fetchTimeoutMillis: 5000,
    };

    // 3. Attempt activation
    const activated = await fetchAndActivate(remoteConfig);
    console.info(`[RemoteConfig] Config ${activated ? "fetched & activated" : "using existing/defaults"}`);

    // 4. Read values
    currentConfig = {
      cloudModelName:
        getValue(remoteConfig, "cloud_model_name").asString() ||
        REMOTE_CONFIG_DEFAULTS.cloudModelName,
      onDeviceBudgetThreshold:
        getValue(remoteConfig, "on_device_budget_threshold").asNumber() ||
        REMOTE_CONFIG_DEFAULTS.onDeviceBudgetThreshold,
      featureDeepAnalysis:
        getValue(remoteConfig, "feature_deep_analysis").asBoolean() ??
        REMOTE_CONFIG_DEFAULTS.featureDeepAnalysis,
      featureWarRoomLite:
        getValue(remoteConfig, "feature_war_room_lite").asBoolean() ??
        REMOTE_CONFIG_DEFAULTS.featureWarRoomLite,
      featureHindiRouting:
        getValue(remoteConfig, "feature_hindi_routing").asBoolean() ??
        REMOTE_CONFIG_DEFAULTS.featureHindiRouting,
      minSupportedAppVersion:
        getValue(remoteConfig, "min_supported_app_version").asString() ||
        REMOTE_CONFIG_DEFAULTS.minSupportedAppVersion,
    };

    isInitialized = true;
    console.debug("[RemoteConfig] Active Configuration:", currentConfig);
  } catch (err) {
    console.warn("[RemoteConfig] Fetch failed, keeping in-app defaults:", err);
  }

  return currentConfig;
}

/**
 * Returns current configuration (either fetched or in-app defaults).
 */
export function getKavachConfig(): KavachRemoteConfig {
  return currentConfig;
}

/**
 * Allows programmatic override in tests or debug panels.
 */
export function setConfigOverride(override: Partial<KavachRemoteConfig>): void {
  currentConfig = { ...currentConfig, ...override };
  console.info("[RemoteConfig] Debug override applied:", currentConfig);
}
