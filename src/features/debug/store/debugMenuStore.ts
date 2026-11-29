import { create } from "zustand";

interface DebugMenuState {
  isOpen: boolean;
  openDebugMenu: () => void;
  closeDebugMenu: () => void;
  toggleDebugMenu: () => void;
}

export const useDebugMenuStore = create<DebugMenuState>((set) => ({
  isOpen: false,
  openDebugMenu: () => set({ isOpen: true }),
  closeDebugMenu: () => set({ isOpen: false }),
  toggleDebugMenu: () => set((s) => ({ isOpen: !s.isOpen })),
}));
