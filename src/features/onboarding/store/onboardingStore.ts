import { create } from "zustand";

const STORAGE_ONBOARDING_KEY = "refrain_onboarding_completed";

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

interface OnboardingState {
  onboardingCompleted: boolean;
  isWizardOpen: boolean;

  completeOnboarding: () => void;
  reopenOnboarding: () => void;
  closeOnboarding: () => void;
  resetOnboardingFlag: () => void;
}

const initialCompleted = readStorage(STORAGE_ONBOARDING_KEY) === "true";

export const useOnboardingStore = create<OnboardingState>((set) => ({
  onboardingCompleted: initialCompleted,
  isWizardOpen: !initialCompleted,

  completeOnboarding: () => {
    writeStorage(STORAGE_ONBOARDING_KEY, "true");
    set({ onboardingCompleted: true, isWizardOpen: false });
  },

  reopenOnboarding: () => {
    set({ isWizardOpen: true });
  },

  closeOnboarding: () => {
    writeStorage(STORAGE_ONBOARDING_KEY, "true");
    set({ onboardingCompleted: true, isWizardOpen: false });
  },

  resetOnboardingFlag: () => {
    writeStorage(STORAGE_ONBOARDING_KEY, null);
    set({ onboardingCompleted: false });
  },
}));
