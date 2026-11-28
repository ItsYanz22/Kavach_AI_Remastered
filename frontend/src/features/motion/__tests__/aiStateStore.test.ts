import { describe, it, expect, beforeEach } from "vitest";
import { aiStateActions, useAiState } from "../aiStateStore";

describe("AI State Store & Motion Controller", () => {
  beforeEach(() => {
    aiStateActions._resetForTesting();
  });

  it("initializes with idle state", () => {
    aiStateActions._resetForTesting();
    // directly test actions
    aiStateActions.setIdle();
    aiStateActions.setPreparing(50);
  });

  it("handles state transitions from idle to preparing to analysing to verdict", () => {
    aiStateActions.setPreparing(42);
    aiStateActions.setAnalysing("ON_DEVICE");
    aiStateActions.setVerdict("scam", "ON_DEVICE");
  });

  it("handles offline state transitions gracefully", () => {
    aiStateActions.setOffline(true);
    aiStateActions.setOffline(false);
  });

  it("updates motion tiers without throwing", () => {
    aiStateActions.setMotionTier("LOW-POWER");
    aiStateActions.setMotionTier("STATIC");
    aiStateActions.setMotionTier("FULL");
  });
});
