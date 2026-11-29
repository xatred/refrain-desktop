export const SUPPORTED_LOCALES = ["ru", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

const LOCALE_STORAGE_KEY = "refrain_locale";

export function getStoredLocale(): Locale {
  if (typeof window === "undefined" || !window.localStorage) return "ru";
  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored && (stored === "ru" || stored === "en")) return stored;
  return getBrowserLocale();
}

export function storeLocale(locale: Locale): void {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }
}

export function getBrowserLocale(): Locale {
  if (typeof window === "undefined") return "ru";
  const langs = window.navigator.languages ?? [window.navigator.language];
  for (const language of langs) {
    const code = language.slice(0, 2).toLowerCase();
    if (code === "ru") return "ru";
    if (code === "en") return "en";
  }
  return "ru";
}
