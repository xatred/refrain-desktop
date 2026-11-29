import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type VisualMode = "full" | "balanced" | "lite";

export const VISUAL_MODES: VisualMode[] = ["full", "balanced", "lite"];

export interface VisualModeState {
  mode: VisualMode;
  ambientAvailable: boolean;
  coverAsBackground: boolean;
  setMode: (mode: VisualMode) => void;
  setAmbientAvailable: (available: boolean) => void;
  setCoverAsBackground: (enabled: boolean) => void;
}

export const useVisualModeStore = create<VisualModeState>()(
  persist(
    (set) => ({
      mode: "full",
      ambientAvailable: false,
      coverAsBackground: true,
      setMode: (mode) => set({ mode }),
      setAmbientAvailable: (ambientAvailable) => set({ ambientAvailable }),
      setCoverAsBackground: (coverAsBackground) => set({ coverAsBackground }),
    }),
    {
      name: "refrain_visual_mode",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        mode: state.mode,
        coverAsBackground: state.coverAsBackground,
      }),
    },
  ),
);

export const useCoverAsBackground = () =>
  useVisualModeStore((s) => s.coverAsBackground);

export const useAmbientEnabled = () =>
  useVisualModeStore((s) => s.mode !== "lite");

export const useLyricsEdgeFade = () =>
  useVisualModeStore((s) => s.mode !== "lite");

export const useLyricsEdgeBlur = () =>
  useVisualModeStore((s) => s.mode === "full");

export const useKawarpEnabled = () =>
  useVisualModeStore((s) => s.mode !== "lite");

export const useGlassBlur = () => useVisualModeStore((s) => s.mode === "full");
