import { useState } from "react";
import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";
import { isEqActive } from "../engine/equalizer";
import { shallowEqual, usePlayerSelector } from "../hooks/usePlayerState";
import { EqualizerPicker } from "./EqualizerPicker";
import { SpeedPitchPicker } from "./SpeedPitchPicker";

export interface AudioEffectsPanelProps {
  initialTab?: "eq" | "speed";
  onClose?: () => void;
}

/**
 * Shared Equalizer + Speed/Pitch panel used in both MiniPlayer and FullscreenPlayer.
 */
export function AudioEffectsPanel({
  initialTab = "eq",
  onClose,
}: AudioEffectsPanelProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<"eq" | "speed">(initialTab);

  const {
    isEqEnabled,
    eqGains,
    playbackRate,
    pitchSemitones,
    isReverbEnabled,
  } = usePlayerSelector(
    (s) => ({
      isEqEnabled: s.isEqEnabled,
      eqGains: s.eqGains,
      playbackRate: s.playbackRate,
      pitchSemitones: s.pitchSemitones,
      isReverbEnabled: s.isReverbEnabled,
    }),
    shallowEqual,
  );

  const eqActive = isEqActive(isEqEnabled, eqGains);
  const speedActive = Boolean(
    (playbackRate && playbackRate !== 1) ||
    (pitchSemitones && pitchSemitones !== 0) ||
    isReverbEnabled,
  );

  return (
    <>
      <div
        role="tablist"
        aria-label={t("player.audio_effects") || "Звук и скорость"}
        className="mb-[12px] grid grid-cols-2 gap-[3px] rounded-[10px] border border-border-primary/50 dark:border-white/[0.08] bg-black/5 dark:bg-white/[0.06] p-[3px]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "eq"}
          onClick={() => setTab("eq")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-[7px] py-1.5 px-2.5 text-[12px] whitespace-nowrap transition-all border-0 cursor-pointer select-none",
            tab === "eq"
              ? "bg-white dark:bg-white/[0.16] text-text-primary dark:text-white font-semibold shadow-xs"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.05] font-medium",
          )}
        >
          <span>{t("player.equalizer") || "Эквалайзер"}</span>
          {eqActive && (
            <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-adw-accent" />
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "speed"}
          onClick={() => setTab("speed")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-[7px] py-1.5 px-2.5 text-[12px] whitespace-nowrap transition-all border-0 cursor-pointer select-none",
            tab === "speed"
              ? "bg-white dark:bg-white/[0.16] text-text-primary dark:text-white font-semibold shadow-xs"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.05] font-medium",
          )}
        >
          <span>{t("player.speed_pitch_short") || "Скорость и тон"}</span>
          {speedActive && (
            <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-adw-accent" />
          )}
        </button>
      </div>

      {tab === "eq" ? (
        <EqualizerPicker />
      ) : (
        <SpeedPitchPicker onClose={onClose} />
      )}
    </>
  );
}
