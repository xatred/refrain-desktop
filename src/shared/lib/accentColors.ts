import { create } from "zustand";

export type AccentColorId =
  | "blue"
  | "teal"
  | "green"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "purple"
  | "slate";

export interface AccentColorPreset {
  id: AccentColorId;
  color: string;
  hover: string;
  active: string;
  gradientStart: string;
  gradientEnd: string;
}

export const ACCENT_STORAGE_KEY = "refrain_accent_color";
export const DEFAULT_ACCENT_COLOR: AccentColorId = "blue";

export const GNOME_ACCENT_COLORS: readonly AccentColorPreset[] = [
  {
    id: "blue",
    color: "#3584e4",
    hover: "#4794ed",
    active: "#286dc2",
    gradientStart: "#73CBFF",
    gradientEnd: "#0A5AFF",
  },
  {
    id: "teal",
    color: "#2190a4",
    hover: "#2ba3b8",
    active: "#1a7585",
    gradientStart: "#5CE1E6",
    gradientEnd: "#0E6E82",
  },
  {
    id: "green",
    color: "#3a944a",
    hover: "#46aa58",
    active: "#2e783c",
    gradientStart: "#6BE585",
    gradientEnd: "#1F6E32",
  },
  {
    id: "yellow",
    color: "#c88800",
    hover: "#d99814",
    active: "#a46f00",
    gradientStart: "#FFD659",
    gradientEnd: "#A86800",
  },
  {
    id: "orange",
    color: "#ed5b00",
    hover: "#ff6d14",
    active: "#c54b00",
    gradientStart: "#FFA348",
    gradientEnd: "#C64600",
  },
  {
    id: "red",
    color: "#e62d42",
    hover: "#f04357",
    active: "#c02033",
    gradientStart: "#FF7B89",
    gradientEnd: "#B81D30",
  },
  {
    id: "pink",
    color: "#d56199",
    hover: "#df75a8",
    active: "#b5497e",
    gradientStart: "#FF9AD0",
    gradientEnd: "#A8326D",
  },
  {
    id: "purple",
    color: "#9141ac",
    hover: "#a353bf",
    active: "#75328d",
    gradientStart: "#CF8FFF",
    gradientEnd: "#6B238B",
  },
  {
    id: "slate",
    color: "#6f8396",
    hover: "#8095a8",
    active: "#596b7c",
    gradientStart: "#A6BACD",
    gradientEnd: "#495A6B",
  },
] as const;

const PRESET_MAP = new Map<AccentColorId, AccentColorPreset>(
  GNOME_ACCENT_COLORS.map((preset) => [preset.id, preset]),
);

export function normalizeAccentColor(raw: unknown): AccentColorId {
  if (typeof raw === "string" && PRESET_MAP.has(raw as AccentColorId)) {
    return raw as AccentColorId;
  }
  return DEFAULT_ACCENT_COLOR;
}

export function getAccentPreset(id: AccentColorId): AccentColorPreset {
  return PRESET_MAP.get(id) ?? GNOME_ACCENT_COLORS[0];
}

export function readStoredAccentColor(): AccentColorId {
  if (typeof window === "undefined") return DEFAULT_ACCENT_COLOR;
  try {
    return normalizeAccentColor(localStorage.getItem(ACCENT_STORAGE_KEY));
  } catch {
    return DEFAULT_ACCENT_COLOR;
  }
}

export function writeStoredAccentColor(id: AccentColorId): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, normalizeAccentColor(id));
  } catch {}
}

export function applyAccentColorToRoot(id: AccentColorId): void {
  if (typeof document === "undefined") return;
  const preset = getAccentPreset(id);
  const root = document.documentElement;
  root.dataset.accent = preset.id;
  root.style.setProperty("--adw-accent", preset.color);
  root.style.setProperty("--adw-accent-hover", preset.hover);
  root.style.setProperty("--adw-accent-active", preset.active);
  root.style.setProperty("--adw-logo-start", preset.gradientStart);
  root.style.setProperty("--adw-logo-end", preset.gradientEnd);
  root.style.setProperty("--accent-primary", preset.color);
  root.style.setProperty("--accent-secondary", preset.hover);
  root.style.setProperty("--accent-tertiary", preset.active);
  root.style.setProperty("--btn-primary-bg", preset.color);
}

interface AccentColorState {
  accentColor: AccentColorId;
  setAccentColor: (id: AccentColorId) => void;
}

export const useAccentColorStore = create<AccentColorState>((set) => ({
  accentColor: readStoredAccentColor(),
  setAccentColor: (id) => {
    const normalized = normalizeAccentColor(id);
    writeStoredAccentColor(normalized);
    applyAccentColorToRoot(normalized);
    set({ accentColor: normalized });
  },
}));
