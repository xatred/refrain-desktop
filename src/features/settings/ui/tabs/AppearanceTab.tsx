import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useTranslation, LOCALE_OPTIONS } from "@/languages";
import { MenuSelect, ToggleSwitch } from "@/shared/ui";
import { revealOriginFromEvent, revealThemeChange } from "@/shared/lib";
import { useVisualModeStore } from "@/features/player/store/visualModeStore";
import { SettingBlock, SettingRow, SettingSection } from "../controls";
import { AccentColorPicker } from "./AccentColorPicker";
import { ThemeCard } from "./ThemeCard";

export function AppearanceTab({ searchQuery }: { searchQuery?: string }) {
  const { t, locale, setLocale } = useTranslation();
  const { theme, setTheme } = useTheme();
  const coverAsBackground = useVisualModeStore((s) => s.coverAsBackground);
  const setCoverAsBackground = useVisualModeStore(
    (s) => s.setCoverAsBackground,
  );
  const electron =
    typeof window !== "undefined" ? window.refrainElectron : null;
  const [rememberWindowBounds, setRememberWindowBounds] = useState(false);

  useEffect(() => {
    let cancelled = false;
    electron
      ?.getRememberWindowBounds?.()
      .then((enabled) => {
        if (!cancelled) setRememberWindowBounds(enabled);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [electron]);

  const changeRememberWindowBounds = (enabled: boolean) => {
    setRememberWindowBounds(enabled);
    electron
      ?.setRememberWindowBounds?.(enabled)
      .then(setRememberWindowBounds)
      .catch(() => setRememberWindowBounds(!enabled));
  };

  return (
    <SettingSection>
      <SettingRow
        title={t("settings.language.label")}
        description={t("settings.language.description")}
        titleKey="settings.language.label"
        descKey="settings.language.description"
        searchQuery={searchQuery}
        control={
          <MenuSelect
            options={LOCALE_OPTIONS}
            value={locale}
            onChange={setLocale}
            className="min-w-[130px]"
            aria-label={t("settings.language.label")}
          />
        }
      />

      <SettingBlock
        title={t("settings.theme.title")}
        description={t("settings.theme.description")}
        titleKey="settings.theme.title"
        descKey="settings.theme.description"
        searchQuery={searchQuery}
      >
        <div className="grid grid-cols-3 gap-[10px]">
          {(
            [
              { value: "system", label: t("settings.theme.system") },
              { value: "light", label: t("settings.theme.light") },
              { value: "dark", label: t("settings.theme.dark") },
            ] as const
          ).map((item) => {
            return (
              <ThemeCard
                key={item.value}
                mode={item.value}
                label={item.label}
                active={theme === item.value}
                onSelect={(event) =>
                  revealThemeChange(
                    () => setTheme(item.value),
                    revealOriginFromEvent(event),
                  )
                }
              />
            );
          })}
        </div>
      </SettingBlock>

      <SettingRow
        title={t("settings.appearance.accent_title")}
        description={t("settings.appearance.accent_desc")}
        titleKey="settings.appearance.accent_title"
        descKey="settings.appearance.accent_desc"
        searchQuery={searchQuery}
        control={<AccentColorPicker />}
      />

      <SettingRow
        title={t("settings.appearance.cover_background_title")}
        description={t("settings.appearance.cover_background_desc")}
        titleKey="settings.appearance.cover_background_title"
        descKey="settings.appearance.cover_background_desc"
        searchQuery={searchQuery}
        control={
          <ToggleSwitch
            checked={coverAsBackground}
            onChange={setCoverAsBackground}
          />
        }
      />

      {electron?.setRememberWindowBounds ? (
        <SettingRow
          title={t("settings.remember_window_bounds.title")}
          description={t("settings.remember_window_bounds.description")}
          titleKey="settings.remember_window_bounds.title"
          descKey="settings.remember_window_bounds.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={rememberWindowBounds}
              onChange={changeRememberWindowBounds}
            />
          }
        />
      ) : null}
    </SettingSection>
  );
}
