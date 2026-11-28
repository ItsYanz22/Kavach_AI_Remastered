import { describe, it, expect, beforeEach } from "vitest";
import {
  REMOTE_CONFIG_DEFAULTS,
  getKavachConfig,
  setConfigOverride,
} from "../remoteConfig";

describe("Firebase Remote Config Layer", () => {
  beforeEach(() => {
    // Reset to defaults
    setConfigOverride({ ...REMOTE_CONFIG_DEFAULTS });
  });

  it("provides in-app defaults for all core configuration keys", () => {
    expect(REMOTE_CONFIG_DEFAULTS.cloudModelName).toBe("gemini-3.5-flash-lite");
    expect(REMOTE_CONFIG_DEFAULTS.onDeviceBudgetThreshold).toBe(1500);
    expect(REMOTE_CONFIG_DEFAULTS.featureDeepAnalysis).toBe(true);
    expect(REMOTE_CONFIG_DEFAULTS.featureWarRoomLite).toBe(false);
    expect(REMOTE_CONFIG_DEFAULTS.featureHindiRouting).toBe(true);
    expect(REMOTE_CONFIG_DEFAULTS.minSupportedAppVersion).toBe("1.0.0");
  });

  it("retrieves default values when running without remote overrides", () => {
    const config = getKavachConfig();
    expect(config.cloudModelName).toBe("gemini-3.5-flash-lite");
    expect(config.onDeviceBudgetThreshold).toBe(1500);
    expect(config.featureDeepAnalysis).toBe(true);
  });

  it("allows setting overrides dynamically without code redeployment", () => {
    setConfigOverride({
      cloudModelName: "gemini-2.5-pro",
      onDeviceBudgetThreshold: 4000,
    });

    const updatedConfig = getKavachConfig();
    expect(updatedConfig.cloudModelName).toBe("gemini-2.5-pro");
    expect(updatedConfig.onDeviceBudgetThreshold).toBe(4000);
  });

  it("maintains partial updates without clobbering unchanged fields", () => {
    setConfigOverride({
      cloudModelName: "gemini-exp-custom",
    });

    const updatedConfig = getKavachConfig();
    expect(updatedConfig.cloudModelName).toBe("gemini-exp-custom");
    expect(updatedConfig.onDeviceBudgetThreshold).toBe(1500);
    expect(updatedConfig.featureDeepAnalysis).toBe(true);
  });
});
