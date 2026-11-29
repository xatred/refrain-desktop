import { describe, it, expect, beforeEach } from "vitest";
import { useOnboardingStore } from "./onboardingStore";

describe("onboardingStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useOnboardingStore.setState({
      onboardingCompleted: false,
      isWizardOpen: true,
    });
  });

  it("completes and persists onboarding flag", () => {
    useOnboardingStore.getState().completeOnboarding();
    expect(useOnboardingStore.getState().onboardingCompleted).toBe(true);
    expect(useOnboardingStore.getState().isWizardOpen).toBe(false);
    expect(localStorage.getItem("refrain_onboarding_completed")).toBe("true");
  });

  it("reopens onboarding wizard cleanly", () => {
    useOnboardingStore.getState().completeOnboarding();
    useOnboardingStore.getState().reopenOnboarding();
    expect(useOnboardingStore.getState().isWizardOpen).toBe(true);
    expect(useOnboardingStore.getState().onboardingCompleted).toBe(true);
  });

  it("resets onboarding completion flag", () => {
    useOnboardingStore.getState().completeOnboarding();
    useOnboardingStore.getState().resetOnboardingFlag();
    expect(useOnboardingStore.getState().onboardingCompleted).toBe(false);
    expect(localStorage.getItem("refrain_onboarding_completed")).toBeNull();
  });
});
