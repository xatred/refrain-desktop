import { useTranslation } from "@/languages";
import { GNOME_ACCENT_COLORS, cn } from "@/shared/lib";
import { useAccentColorStore } from "../../store/customizationStore";

export function AccentColorPicker() {
  const { t } = useTranslation();
  const accentColor = useAccentColorStore((s) => s.accentColor);
  const setAccentColor = useAccentColorStore((s) => s.setAccentColor);

  return (
    <div
      role="radiogroup"
      aria-label={t("settings.appearance.accent_title")}
      className="flex flex-wrap items-center gap-2.5"
    >
      {GNOME_ACCENT_COLORS.map((preset) => {
        const selected = accentColor === preset.id;
        const label = t(`settings.appearance.accents.${preset.id}`);
        return (
          <button
            key={preset.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => setAccentColor(preset.id)}
            style={{ backgroundColor: preset.color }}
            className={cn(
              "relative flex size-[26px] shrink-0 items-center justify-center rounded-full border-0 p-0 cursor-pointer transition-transform duration-150 ease-out active:scale-90",
              selected
                ? "scale-110 ring-2 ring-text-primary/80 ring-offset-2 ring-offset-bg-surface dark:ring-offset-[#242424]"
                : "hover:scale-110 opacity-90 hover:opacity-100",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-[8px] rounded-full bg-white transition-transform duration-150",
                selected ? "scale-100 opacity-100" : "scale-0 opacity-0",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
