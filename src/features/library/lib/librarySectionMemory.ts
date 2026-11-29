import type { LibraryTab } from "../types";

export type OnlineLibrarySection = "likes" | "cached" | "local" | LibraryTab;

const LIBRARY_SECTION_STORAGE_KEY = "refrain_library_last_section";

const VALID_ONLINE_SECTIONS = new Set<string>([
  "likes",
  "cached",
  "local",
  "all",
  "playlists",
  "albums",
  "artists",
]);

let lastOnlineSection: OnlineLibrarySection | null = null;

export function isValidOnlineLibrarySection(
  value: string | null | undefined,
): value is OnlineLibrarySection {
  return Boolean(value && VALID_ONLINE_SECTIONS.has(value));
}

export function rememberLibrarySection(section: OnlineLibrarySection): void {
  lastOnlineSection = section;
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(LIBRARY_SECTION_STORAGE_KEY, section);
    }
  } catch {}
}

export function getRememberedLibrarySection(): OnlineLibrarySection | null {
  if (lastOnlineSection) return lastOnlineSection;
  try {
    if (typeof sessionStorage !== "undefined") {
      const saved = sessionStorage.getItem(LIBRARY_SECTION_STORAGE_KEY);
      if (isValidOnlineLibrarySection(saved)) {
        lastOnlineSection = saved;
        return saved;
      }
    }
  } catch {}
  return null;
}

export function resetRememberedLibrarySectionForTest(): void {
  lastOnlineSection = null;
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(LIBRARY_SECTION_STORAGE_KEY);
    }
  } catch {}
}
