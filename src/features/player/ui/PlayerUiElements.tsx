import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/languages";
import { VolumePicker } from "./VolumePicker";
import { AudioEffectsPanel } from "./AudioEffectsPanel";
import { AdwEqualizerIcon } from "./AdwaitaPlayerIcons";
import { FullscreenCoverArt } from "./FullscreenCoverArt";
import { FullscreenTrackInfo } from "./FullscreenTrackInfo";
import { FullscreenTimeline } from "./FullscreenTimeline";
import { FullscreenTransportControls } from "./FullscreenTransportControls";
import {
  BASE_COLUMN_WIDTH,
  fullscreenColumnScale,
} from "../lib/fullscreenScale";
import { isEqActive } from "../engine/equalizer";
import { shallowEqual, usePlayerSelector } from "../hooks/usePlayerState";
import { useWindowState } from "@/features/navigation/hooks/useWindowState";

function FullscreenBottomControls() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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

  const effectsActive = Boolean(
    isEqActive(isEqEnabled, eqGains) ||
    (playbackRate && playbackRate !== 1) ||
    (pitchSemitones && pitchSemitones !== 0) ||
    isReverbEnabled,
  );

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && !rootRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const label = t("player.audio_effects") || "Sound & Speed";

  return (
    <div
      ref={rootRef}
      className="relative mt-[20px] flex w-full items-center justify-center"
      data-no-window-drag
    >
      <div className="flex w-[78%] min-w-[220px] items-center gap-2.5">
        <VolumePicker
          className="flex-1 min-w-0"
          size="sm"
          iconSize={22}
          iconClassName="text-white opacity-80 hover:opacity-100"
        />
        <button
          type="button"
          aria-label={label}
          aria-expanded={open}
          title={open ? undefined : label}
          data-no-tooltip={open ? "true" : undefined}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "relative inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border-none cursor-pointer transition-all duration-150 active:scale-95",
            open || effectsActive
              ? "bg-white/[0.18] text-white"
              : "bg-white/[0.08] text-white/75 hover:bg-white/[0.16] hover:text-white",
          )}
        >
          <AdwEqualizerIcon size={15} />
          {effectsActive && (
            <span className="absolute top-[4px] right-[4px] h-[5px] w-[5px] rounded-full bg-adw-accent" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <div className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-3 -translate-x-1/2">
            <motion.div
              key="fullscreen-audio-effects"
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto w-[344px] max-w-[calc(100vw-32px)] rounded-[18px] p-[14px] bg-black/40 backdrop-blur-[34px] backdrop-saturate-[165%] border border-white/[0.13] shadow-[0_18px_48px_rgba(0,0,0,0.52),inset_0_0.5px_0_rgba(255,255,255,0.14)] text-white"
            >
              <AudioEffectsPanel onClose={() => setOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function useFullscreenColumnScale(): number {
  const { isEdgeToEdge } = useWindowState();
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!isEdgeToEdge) {
      setScale(1);
      return;
    }
    const update = () =>
      setScale(fullscreenColumnScale(window.innerWidth, window.innerHeight));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isEdgeToEdge]);

  return scale;
}

interface PlayerUiElementsProps {
  onDuration?: (duration: number) => void;
  onClose?: () => void;
  onCoverDoubleClick?: () => void;
  layout?: "vertical" | "horizontal";
}

const LAYOUT_TRANSITION = {
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1],
} as const;

export function PlayerUiElements({
  onClose,
  onCoverDoubleClick,
}: PlayerUiElementsProps) {
  const scale = useFullscreenColumnScale();
  const scaled = scale > 1;
  const columnWidth = Math.round(BASE_COLUMN_WIDTH * scale);
  const columnStyle = scaled ? { width: columnWidth } : undefined;
  const columnClass = cn(
    "min-w-[260px]",
    !scaled && "w-[min(380px,85vw,calc(100vh-280px))]",
  );

  return (
    <motion.div
      layout
      transition={LAYOUT_TRANSITION}
      className={cn("flex flex-col", columnClass)}
      style={columnStyle}
    >
      <motion.div
        layout
        transition={LAYOUT_TRANSITION}
        className="relative aspect-square w-full shrink-0"
      >
        <FullscreenCoverArt
          sizes={`${columnWidth}px`}
          onDoubleClick={onCoverDoubleClick}
        />
      </motion.div>

      <motion.div
        layout="position"
        transition={LAYOUT_TRANSITION}
        className="flex flex-col w-full"
      >
        <div className="mt-[20px]">
          <FullscreenTrackInfo onClose={onClose} />
        </div>

        <div className="mt-[18px]">
          <FullscreenTimeline />
        </div>

        <div className="mt-[18px]">
          <FullscreenTransportControls />
        </div>

        <FullscreenBottomControls />
      </motion.div>
    </motion.div>
  );
}

export default PlayerUiElements;
