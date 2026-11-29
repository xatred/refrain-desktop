import { describe, it, expect, beforeEach } from "vitest";
import {
  ACCENT_STORAGE_KEY,
  applyAccentColorToRoot,
  DEFAULT_ACCENT_COLOR,
  getAccentPreset,
  GNOME_ACCENT_COLORS,
  normalizeAccentColor,
  readStoredAccentColor,
  writeStoredAccentColor,
} from "./accentColors";

describe("accentColors", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-accent");
    document.documentElement.style.cssText = "";
  });

  it("normalizes unknown accent values to default blue", () => {
    expect(normalizeAccentColor("unknown")).toBe(DEFAULT_ACCENT_COLOR);
    expect(normalizeAccentColor(null)).toBe("blue");
    expect(normalizeAccentColor("purple")).toBe("purple");
  });

  it("persists and reads accent color in localStorage", () => {
    expect(readStoredAccentColor()).toBe("blue");
    writeStoredAccentColor("teal");
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe("teal");
    expect(readStoredAccentColor()).toBe("teal");
  });

  it("applies CSS custom properties to document root", () => {
    const purple = getAccentPreset("purple");
    applyAccentColorToRoot("purple");
    const root = document.documentElement;
    expect(root.dataset.accent).toBe("purple");
    expect(root.style.getPropertyValue("--adw-accent")).toBe(purple.color);
    expect(root.style.getPropertyValue("--adw-accent-hover")).toBe(
      purple.hover,
    );
    expect(root.style.getPropertyValue("--adw-accent-active")).toBe(
      purple.active,
    );
    expect(root.style.getPropertyValue("--adw-logo-start")).toBe(
      purple.gradientStart,
    );
    expect(root.style.getPropertyValue("--adw-logo-end")).toBe(
      purple.gradientEnd,
    );
    expect(GNOME_ACCENT_COLORS).toHaveLength(9);
  });
});
