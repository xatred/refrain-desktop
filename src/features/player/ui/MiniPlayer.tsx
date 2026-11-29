import { memo } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AdwPreviousIcon,
  AdwNextIcon,
  AdwVolumeIcon,
  AdwShuffleIcon,
  AdwRepeatIcon,
  AdwRepeatOneIcon,
  AdwEqualizerIcon,
  AdwQueueIcon,
  AdwChevronLeftIcon,
  AdwChevronRightIcon,
} from "./AdwaitaPlayerIcons";
import { AnimatedLikeButton } from "./AnimatedLikeButton";
import { PlayPauseIcon } from "./morphPlayerIcons";

import { shallowEqual, usePlayerSelector } from "../hooks/usePlayerState";
import { playerEngine } from "../engine/playerEngine";
import { isRadioContext, nextRepeatMode } from "../engine/radioMode";
import { useTranslation } from "@/languages";
import { useIsTrackLiked, useToggleTrackLike } from "@/features/library/hooks";
import { usePlayerStore } from "../store/playerStore";
import { toVolumeGain, toVolumeLevel } from "../engine/volume";
import { VolumeColumn } from "./VolumeColumn";
import { AudioEffectsPanel } from "./AudioEffectsPanel";
import { formatPlaybackTime } from "./TimelineSlider";
import { AdwMusicNoteIcon } from "./AdwaitaPlayerIcons";
import { isEqActive } from "../engine/equalizer";
import { CoverImage } from "@/features/covers";
import { ArtistAvatar, ArtistLink } from "@/features/artist";
import { isLocalTrackId } from "@/shared/media/local";
import DropdownMenu from "@/shared/ui/DropdownMenu";
import { useSongMenuItems } from "../hooks/useSongMenuItems";
import { cn } from "@/shared/lib";

const TRACK_SWAP_EASE = [0.22, 1, 0.36, 1] as const;
const COVER_FADE = { duration: 0.25, ease: TRACK_SWAP_EASE };
const TEXT_SWAP = { duration: 0.2, ease: TRACK_SWAP_EASE };

interface MiniProgressBarProps {
  durationMs: number;
  isPlaying: boolean;
  onSeek: (positionMs: number) => void;
}

function MiniProgressBar({
  durationMs,
  isPlaying,
  onSeek,
}: MiniProgressBarProps) {
  const positionMs = usePlayerSelector((s) => s.positionMs);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragMs, setDragMs] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [showRemaining, setShowRemaining] = useState(false);

  const safeDuration = Math.max(0, durationMs);
  const playbackMs = Math.min(
    Math.max(0, positionMs),
    safeDuration || Infinity,
  );
  const shownMs = dragMs !== null ? dragMs : playbackMs;
  const ratio =
    safeDuration > 0 ? Math.min(1, Math.max(0, shownMs / safeDuration)) : 0;
  const pct = ratio * 100;
  const isScrubbing = dragMs !== null;
  const thumbVisible = hovered || isScrubbing;

  const positionFromClientX = (clientX: number): number => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || safeDuration <= 0) return 0;
    const clamped = Math.max(
      0,
      Math.min(1, (clientX - rect.left) / rect.width),
    );
    return clamped * safeDuration;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || safeDuration <= 0) return;
    e.stopPropagation();
    e.preventDefault();
    const initialMs = positionFromClientX(e.clientX);
    setDragMs(initialMs);

    const onMove = (ev: PointerEvent) => {
      setDragMs(positionFromClientX(ev.clientX));
    };
    const onUp = (ev: PointerEvent) => {
      const finalMs = positionFromClientX(ev.clientX);
      setDragMs(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      onSeek(finalMs);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onSeek(Math.min(safeDuration, shownMs + 5000));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onSeek(Math.max(0, shownMs - 5000));
    } else if (e.key === "Home") {
      e.preventDefault();
      onSeek(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onSeek(safeDuration);
    }
  };

  const remainingMs = Math.max(0, safeDuration - shownMs);

  return (
    <div className="flex w-full items-center gap-[10px] select-none prevent-seek">
      <span
        className={cn(
          "w-[36px] shrink-0 text-right text-[11px] tabular-nums transition-colors duration-150",
          isScrubbing
            ? "font-semibold text-text-primary"
            : "font-medium text-text-tertiary",
        )}
      >
        {formatPlaybackTime(shownMs)}
      </span>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={safeDuration}
        aria-valuenow={Math.round(shownMs)}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex h-[18px] flex-1 cursor-pointer items-center outline-none"
      >
        <motion.div
          initial={false}
          animate={{
            scaleY: isScrubbing ? 1.85 : thumbVisible ? 1.65 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 440,
            damping: 26,
            mass: 0.7,
          }}
          className={cn(
            "relative h-[3.5px] w-full origin-center overflow-hidden rounded-full transition-colors duration-150",
            thumbVisible
              ? "bg-black/[0.16] dark:bg-white/[0.19]"
              : "bg-black/[0.11] dark:bg-white/[0.13]",
          )}
        >
          <div
            className={cn(
              "absolute inset-0 rounded-full bg-adw-accent will-change-transform",
              isScrubbing
                ? "transition-none"
                : isPlaying
                  ? "transition-transform duration-150 linear"
                  : "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{
              transform: `translateX(${pct - 100}%)`,
            }}
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${pct}%` }}
        >
          <motion.div
            initial={false}
            animate={{
              scale: isScrubbing ? 1.15 : thumbVisible ? 1 : 0.4,
              opacity: thumbVisible ? 1 : 0,
            }}
            transition={{
              type: "spring",
              stiffness: 480,
              damping: 26,
              mass: 0.65,
            }}
            className="h-[11px] w-[11px] rounded-full bg-white ring-[2px] ring-adw-accent shadow-xs"
          />
        </div>
      </div>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => setShowRemaining((v) => !v)}
        aria-label={
          showRemaining ? "Show total duration" : "Show remaining time"
        }
        className="w-[38px] shrink-0 text-left text-[11px] font-medium tabular-nums text-text-tertiary hover:text-text-secondary transition-colors border-0 bg-transparent p-0 cursor-pointer"
      >
        {showRemaining && safeDuration > 0
          ? `-${formatPlaybackTime(remainingMs)}`
          : formatPlaybackTime(safeDuration)}
      </button>
    </div>
  );
}

export interface MiniPlayerProps {
  onQueueOpenChange?: (open: boolean) => void;
  onQueueToggle?: () => void;
  onFullscreenOpen?: () => void;
  embedded?: boolean;
}

/**
 * The track cover, crossfading on a track change: the incoming cover fades in
 * over the outgoing one once it has loaded, and only then is the old one
 * dropped, so the tile never shows empty in between.
 */
function CrossfadeCover({ url, size = 40 }: { url: string; size?: number }) {
  const [layers, setLayers] = useState<string[]>(() => (url ? [url] : []));
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());

  if (!url && layers.length > 0) setLayers([]);
  else if (url && layers[layers.length - 1] !== url) {
    setLayers([...layers.filter((layer) => layer !== url), url]);
  }

  const markLoaded = (layer: string) => {
    setLoaded((current) =>
      current.has(layer) ? current : new Set(current).add(layer),
    );
  };

  const dropBelow = (layer: string) => {
    setLayers((current) => {
      const index = current.indexOf(layer);
      return index > 0 ? current.slice(index) : current;
    });
    setLoaded((current) => {
      const next = new Set(
        [...current].filter((item) => layers.includes(item)),
      );
      return next.size === current.size ? current : next;
    });
  };

  const nothingShown = !layers.some((layer) => loaded.has(layer));

  return (
    <>
      {nothingShown && (
        <div
          className={`absolute inset-0 flex items-center justify-center text-text-tertiary ${
            url
              ? "animate-pulse bg-bg-elevated"
              : "bg-bg-panel dark:bg-[#1e1e1e]"
          }`}
        >
          {!url && <AdwMusicNoteIcon size={18} />}
        </div>
      )}
      {layers.map((layer) => (
        <motion.div
          key={layer}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: loaded.has(layer) ? 1 : 0 }}
          transition={COVER_FADE}
          onAnimationComplete={() => {
            if (loaded.has(layer)) dropBelow(layer);
          }}
        >
          <CoverImage
            src={layer}
            alt="Track artwork"
            width={size}
            height={size}
            priority
            draggable={false}
            onLoad={() => markLoaded(layer)}
            className="h-full w-full object-cover rounded-[8px]"
          />
        </motion.div>
      ))}
    </>
  );
}

function MiniPlayer({
  onQueueOpenChange: _onQueueOpenChange,
  onQueueToggle,
  onFullscreenOpen,
  embedded = false,
}: MiniPlayerProps) {
  const player = usePlayerSelector(
    (s) => ({
      currentTrack: s.currentTrack,
      durationMs: s.durationMs,
      status: s.status,
      volume: s.volume,
      repeat: s.repeat,
      shuffle: s.shuffle,
      playbackContext: s.playbackContext,
      isEqEnabled: s.isEqEnabled,
      eqGains: s.eqGains,
      playbackRate: s.playbackRate,
      pitchSemitones: s.pitchSemitones,
      isReverbEnabled: s.isReverbEnabled,
    }),
    shallowEqual,
  );
  const { t } = useTranslation();
  const miniPlayerStyle = usePlayerStore((state) => state.miniPlayerStyle);
  const usesRoundedStyle = !embedded && miniPlayerStyle === "rounded";

  const coverUrl = player.currentTrack?.coverUrl || "";

  const [volumeOpen, setVolumeOpen] = useState(false);
  const volumePinnedRef = useRef(false);
  const [volumePopupStyle, setVolumePopupStyle] = useState<React.CSSProperties>(
    { bottom: 60 },
  );
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [effectsPopupStyle, setEffectsPopupStyle] =
    useState<React.CSSProperties>({});
  const miniPlayerRootRef = useRef<HTMLDivElement>(null);
  const volumePopupRef = useRef<HTMLDivElement>(null);
  const volumeToggleRef = useRef<HTMLButtonElement>(null);
  const effectsPopupRef = useRef<HTMLDivElement>(null);
  const effectsToggleRef = useRef<HTMLButtonElement>(null);
  const volumeHoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const [isVolumeDragging, setIsVolumeDragging] = useState(false);

  const [toolsCollapsed, setToolsCollapsed] = useState(() => {
    try {
      return localStorage.getItem("refrain_mini_tools_collapsed") === "true";
    } catch {
      return false;
    }
  });

  const toggleToolsCollapsed = useCallback(() => {
    setToolsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("refrain_mini_tools_collapsed", String(next));
      } catch {}
      if (next) {
        setEffectsOpen(false);
        setVolumeOpen(false);
      }
      return next;
    });
  }, []);

  const currentTrack = player.currentTrack;
  const volumeLevel = toVolumeLevel(player.volume);
  const lastNonZeroVolumeRef = useRef(0.7);
  useEffect(() => {
    if (player.volume > 0) {
      lastNonZeroVolumeRef.current = player.volume;
    }
  }, [player.volume]);

  const isLocal = isLocalTrackId(currentTrack?.id);
  const isLiked = useIsTrackLiked(currentTrack?.id);
  const eqActive = isEqActive(player.isEqEnabled, player.eqGains);
  const speedActive = Boolean(
    (player.playbackRate && player.playbackRate !== 1) ||
    (player.pitchSemitones && player.pitchSemitones !== 0) ||
    player.isReverbEnabled,
  );

  const effectsActive = Boolean(eqActive || speedActive);
  const hasActiveTools = effectsActive;
  const toggleLike = useToggleTrackLike();

  const handleLikeToggle = useCallback(() => {
    if (!currentTrack) return;
    toggleLike(currentTrack.id, currentTrack);
  }, [currentTrack, toggleLike]);

  const durationMs =
    player.durationMs > 0
      ? player.durationMs
      : (player.currentTrack?.durationMs ?? 0);

  const isPlaying = player.status === "playing";
  const isLoading = player.status === "loading";
  const trackTitle = player.currentTrack?.title ?? t("player.nothing_playing");
  const trackArtists = player.currentTrack?.artists ?? t("player.choose_track");

  const songMenuItems = useSongMenuItems({
    id: currentTrack?.id,
    title: currentTrack?.title ?? "",
    artists: currentTrack?.artists ?? "",
    coverUrl: currentTrack?.coverUrl ?? "",
    durationMs: currentTrack?.durationMs,
  });
  const trackMenuItems = useMemo(
    () =>
      songMenuItems.filter(
        (item) => item.id !== "like-track" && item.id !== "unlike-track",
      ),
    [songMenuItems],
  );
  const [trackMenuPosition, setTrackMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const handleTrackContextMenu = useCallback(
    (event: React.MouseEvent) => {
      if (!currentTrack || trackMenuItems.length === 0) return;
      event.preventDefault();
      event.stopPropagation();
      setTrackMenuPosition({ x: event.clientX, y: event.clientY });
    },
    [currentTrack, trackMenuItems.length],
  );

  // off -> all (loop the whole queue/playlist) -> one (loop the track) -> off
  const repeatIcon = useMemo(() => {
    if (player.repeat === "one") return <AdwRepeatOneIcon size={15} />;
    return <AdwRepeatIcon size={15} />;
  }, [player.repeat]);
  const repeatLabel = t(`player.repeat_${player.repeat}`);

  const iconButtonClass =
    "inline-flex h-[28px] w-[28px] items-center justify-center rounded-[6px] text-text-secondary transition-all duration-150 hover:bg-black/5 dark:hover:bg-white/[0.08] hover:text-text-primary active:scale-95 border-none bg-transparent cursor-pointer";

  const clearVolumeHoverTimer = useCallback(() => {
    if (volumeHoverCloseTimerRef.current) {
      clearTimeout(volumeHoverCloseTimerRef.current);
      volumeHoverCloseTimerRef.current = null;
    }
  }, []);

  const updateVolumePopupPosition = useCallback(() => {
    const toggle = volumeToggleRef.current;
    const root = miniPlayerRootRef.current;
    if (!toggle || !root) return;
    const toggleRect = toggle.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    const bar =
      toggle.closest<HTMLElement>(".bg-bg-toolbox") || toggle.parentElement;
    const barRect = bar?.getBoundingClientRect();

    const popupW = 46;
    const btnW = toggleRect.width;
    const right = rootRect.right - toggleRect.right + (btnW - popupW) / 2;
    const targetTop = barRect ? barRect.top : toggleRect.top;
    const bottom = rootRect.bottom - targetTop + 8;

    setVolumePopupStyle({
      right: Math.max(8, right),
      bottom: Math.round(bottom),
    });
  }, []);

  const handleVolumeMouseEnter = useCallback(() => {
    if (effectsOpen) return;
    clearVolumeHoverTimer();
    updateVolumePopupPosition();
    setVolumeOpen(true);
  }, [clearVolumeHoverTimer, updateVolumePopupPosition, effectsOpen]);

  const handleVolumeMouseLeave = useCallback(() => {
    clearVolumeHoverTimer();
    // Keep open while user is actively dragging the slider
    if (isVolumeDragging || volumePinnedRef.current) return;
    volumeHoverCloseTimerRef.current = setTimeout(() => {
      setVolumeOpen(false);
    }, 140);
  }, [clearVolumeHoverTimer, isVolumeDragging]);

  const handleVolumeWheel = useCallback(
    (e: React.WheelEvent) => {
      e.stopPropagation();
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.04 : -0.04;
      const nextLevel = Math.min(1, Math.max(0, volumeLevel + delta));
      playerEngine.setVolume(toVolumeGain(nextLevel));
      setVolumeOpen(true);
      clearVolumeHoverTimer();
      if (volumePinnedRef.current) return;
      volumeHoverCloseTimerRef.current = setTimeout(() => {
        setVolumeOpen(false);
      }, 1200);
    },
    [clearVolumeHoverTimer, volumeLevel],
  );

  const handleVolumeDraggingChange = useCallback((dragging: boolean) => {
    setIsVolumeDragging(dragging);
  }, []);

  useEffect(() => {
    return () => {
      clearVolumeHoverTimer();
    };
  }, [clearVolumeHoverTimer]);

  useEffect(() => {
    if (!volumeOpen) {
      volumePinnedRef.current = false;
      return;
    }
    updateVolumePopupPosition();
  }, [volumeOpen, updateVolumePopupPosition]);

  // measured in the click handler, before the popup mounts: positioning it in an
  // effect afterwards moved it on its first open, and framer flew the active
  // preset / tab pills in from the unpositioned spot outside the card
  const popupStyleFor = (toggle: HTMLElement | null): React.CSSProperties => {
    const root = miniPlayerRootRef.current;
    if (!toggle || !root) return {};
    const toggleRect = toggle.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    const popupW = 344;
    const btnW = toggleRect.width;
    const right = rootRect.right - toggleRect.right + (btnW - popupW) / 2;
    return { right: Math.max(8, right) };
  };

  useEffect(() => {
    const onDocumentPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) {
        return;
      }

      if (volumeOpen) {
        const clickedVolumePopup = volumePopupRef.current?.contains(target);
        const clickedVolumeToggle = volumeToggleRef.current?.contains(target);
        if (!clickedVolumePopup && !clickedVolumeToggle) {
          clearVolumeHoverTimer();
          setVolumeOpen(false);
        }
      }

      if (effectsOpen) {
        const clickedEffectsPopup = effectsPopupRef.current?.contains(target);
        const clickedEffectsToggle = effectsToggleRef.current?.contains(target);
        if (!clickedEffectsPopup && !clickedEffectsToggle) {
          setEffectsOpen(false);
        }
      }
    };

    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (volumeOpen) {
          event.preventDefault();
          event.stopPropagation();
          clearVolumeHoverTimer();
          setVolumeOpen(false);
        }
        if (effectsOpen) {
          event.preventDefault();
          event.stopPropagation();
          setEffectsOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", onDocumentPointerDown, true);
    document.addEventListener("keydown", onDocumentKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", onDocumentPointerDown, true);
      document.removeEventListener("keydown", onDocumentKeyDown, true);
    };
  }, [clearVolumeHoverTimer, effectsOpen, volumeOpen]);

  return (
    <div
      ref={miniPlayerRootRef}
      className={`relative select-none ${
        embedded ? "mx-3 mb-2.5 h-[72px]" : "h-[72px] w-full"
      }`}
    >
      <AnimatePresence>
        {volumeOpen && (
          <motion.div
            key="volume-popup"
            ref={volumePopupRef}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96, pointerEvents: "none" }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-[68px] z-[99] w-[46px] rounded-[14px] px-2 pt-2.5 pb-2 bg-bg-surface/90 dark:bg-[#242424]/90 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.09] shadow-[0_12px_32px_rgba(0,0,0,0.2)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.58)] prevent-seek flex flex-col items-center"
            style={volumePopupStyle}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseEnter={clearVolumeHoverTimer}
            onMouseLeave={handleVolumeMouseLeave}
          >
            <div className="absolute inset-x-0 -bottom-[10px] top-0 pointer-events-auto" />

            <VolumeColumn onDraggingChange={handleVolumeDraggingChange} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {effectsOpen && (
          <motion.div
            key="audio-effects-popup"
            ref={effectsPopupRef}
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[82px] z-[92] w-[344px] rounded-[16px] p-[14px] bg-bg-surface dark:bg-[#242424] border border-black/[0.08] dark:border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.18)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.52)] prevent-seek"
            style={effectsPopupStyle}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <AudioEffectsPanel onClose={() => setEffectsOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`relative h-full w-full overflow-hidden ${
          usesRoundedStyle
            ? "rounded-full border border-border-primary/60 dark:border-white/[0.08] bg-bg-surface dark:bg-[#242424]"
            : embedded
              ? "bg-bg-surface dark:bg-[#242424] rounded-[14px] border border-border-primary/60 dark:border-white/[0.08] shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
              : "rounded-2xl border border-border-primary/60 dark:border-white/[0.08] bg-bg-surface dark:bg-[#242424]"
        }`}
      >
        <div
          className={`relative grid h-full ${
            embedded
              ? "grid-cols-[minmax(220px,280px)_minmax(260px,1fr)_minmax(140px,220px)]"
              : "grid-cols-[minmax(220px,286px)_minmax(240px,1fr)_minmax(140px,200px)]"
          }`}
        >
          <div
            className="col-start-1 min-w-0 flex h-full items-center gap-[14px] px-[18px] pt-[1px] cursor-default"
            onContextMenu={handleTrackContextMenu}
          >
            {trackMenuPosition && (
              <div className="absolute h-0 w-0 pointer-events-auto">
                <DropdownMenu
                  trigger={<span />}
                  items={trackMenuItems}
                  open
                  onOpenChange={(open) => {
                    if (!open) setTrackMenuPosition(null);
                  }}
                  position={trackMenuPosition}
                />
              </div>
            )}
            <div
              role="button"
              tabIndex={0}
              aria-label="Open player"
              className="relative h-[44px] w-[44px] shrink-0 overflow-hidden rounded-[8px] border border-black/[0.08] dark:border-white/[0.08] bg-bg-panel dark:bg-[#1e1e1e] cursor-pointer pointer-events-auto prevent-seek"
              onClick={onFullscreenOpen}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <CrossfadeCover url={coverUrl} size={44} />
            </div>
            {/* old title and artist leave upwards while the new ones come in
                from below; both share one grid cell so nothing reflows */}
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] pointer-events-none">
              <AnimatePresence initial={false}>
                <motion.div
                  key={player.currentTrack?.id ?? "none"}
                  className="col-start-1 row-start-1 flex min-w-0 flex-col"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={TEXT_SWAP}
                >
                  <p
                    className="m-0 truncate text-[14px] font-semibold text-text-primary flex items-center gap-[6px] pointer-events-none"
                    style={{
                      lineHeight: "18px",
                      letterSpacing: "0",
                    }}
                  >
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label="Open player"
                      className="min-w-0 truncate cursor-pointer pointer-events-auto prevent-seek hover:underline"
                      onClick={onFullscreenOpen}
                      onPointerDown={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onFullscreenOpen?.();
                        }
                      }}
                    >
                      {trackTitle}
                    </span>
                  </p>
                  <p
                    className="m-0 mt-[2px] flex min-w-0 items-center gap-[5px] text-[12px] font-normal text-text-secondary pointer-events-none"
                    style={{
                      lineHeight: "15px",
                    }}
                  >
                    {player.currentTrack?.explicit && (
                      <span className="inline-flex h-[14px] w-[14px] shrink-0 -translate-y-px items-center justify-center rounded-[3.5px] bg-black/10 dark:bg-white/[0.1] text-[8px] font-[600] leading-none text-text-primary">
                        <span className="translate-y-[0.5px] [text-box:trim-both_cap_alphabetic]">
                          E
                        </span>
                      </span>
                    )}
                    {!isLocal && (
                      <ArtistAvatar
                        artistId={player.currentTrack?.artistId}
                        artistList={player.currentTrack?.artistList}
                        size={15}
                        className="-translate-y-px"
                      />
                    )}
                    <ArtistLink
                      name={trackArtists}
                      artistId={player.currentTrack?.artistId}
                      artistList={player.currentTrack?.artistList}
                      plain={isLocal}
                      className="text-text-secondary hover:text-text-primary transition-colors pointer-events-auto"
                    />
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            {!isLocal && (
              <AnimatedLikeButton
                trackId={player.currentTrack?.id}
                liked={isLiked}
                size={17}
                burstRadius={15}
                ariaLabel={isLiked ? "Unlike" : "Like"}
                className={`h-[32px] w-[32px] pointer-events-auto prevent-seek ${
                  isLiked
                    ? "text-adw-accent hover:bg-adw-accent/10"
                    : "text-text-tertiary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.08]"
                }`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={handleLikeToggle}
              />
            )}
          </div>

          {/* Center: Transport (Shuffle / Prev / Play / Next / Repeat) + Slim Progress Bar */}
          <div className="col-start-2 flex flex-col items-center justify-center gap-[3px] min-w-0 px-3">
            <div className="flex items-center justify-center gap-[10px]">
              <button
                type="button"
                aria-label="Shuffle"
                title={
                  player.shuffle
                    ? t("player.shuffle_on")
                    : t("player.shuffle_off")
                }
                className={cn(
                  "relative inline-flex h-[30px] w-[30px] items-center justify-center rounded-full transition-all active:scale-95 border-none bg-transparent cursor-pointer hover:bg-black/5 dark:hover:bg-white/[0.07]",
                  player.shuffle
                    ? "text-adw-accent"
                    : "text-text-secondary hover:text-text-primary",
                )}
                onClick={() => playerEngine.setShuffle(!player.shuffle)}
              >
                <AdwShuffleIcon size={15} />
              </button>

              <button
                type="button"
                aria-label="Previous track"
                className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.07] active:scale-95 transition-all border-none bg-transparent cursor-pointer"
                onClick={() => {
                  void playerEngine.skipPrevious();
                }}
              >
                <AdwPreviousIcon className="h-[15px] w-[15px]" />
              </button>

              <motion.button
                type="button"
                aria-label={isPlaying ? "Pause" : "Play"}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 520, damping: 28 }}
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white transition-colors duration-150 border-none cursor-pointer shadow-xs"
                onClick={() => {
                  void playerEngine.togglePlayPause();
                }}
              >
                <PlayPauseIcon
                  isPlaying={isPlaying}
                  isLoading={isLoading}
                  size={16}
                />
              </motion.button>

              <button
                type="button"
                aria-label="Next track"
                className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.07] active:scale-95 transition-all border-none bg-transparent cursor-pointer"
                onClick={() => {
                  void playerEngine.skipNext();
                }}
              >
                <AdwNextIcon className="h-[15px] w-[15px]" />
              </button>

              <button
                type="button"
                aria-label={repeatLabel}
                title={repeatLabel}
                className={cn(
                  "relative inline-flex h-[30px] w-[30px] items-center justify-center rounded-full transition-all active:scale-95 border-none bg-transparent cursor-pointer hover:bg-black/5 dark:hover:bg-white/[0.07]",
                  player.repeat !== "off"
                    ? "text-adw-accent"
                    : "text-text-secondary hover:text-text-primary",
                )}
                onClick={() =>
                  playerEngine.setRepeat(
                    nextRepeatMode(
                      player.repeat,
                      isRadioContext(player.playbackContext),
                    ),
                  )
                }
              >
                {repeatIcon}
              </button>
            </div>

            <div className="w-full max-w-[480px]">
              <MiniProgressBar
                durationMs={durationMs}
                isPlaying={isPlaying}
                onSeek={(ms) => playerEngine.seek(ms)}
              />
            </div>
          </div>

          <div className="col-start-3 flex h-full items-center pl-[10px] pr-[16px]">
            <div
              className="ml-auto flex items-center rounded-[10px] bg-black/5 dark:bg-white/[0.06] border border-border-primary/40 dark:border-white/[0.06] p-[3px] prevent-seek cursor-default transition-all duration-200"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <AnimatePresence initial={false}>
                {!toolsCollapsed && (
                  <motion.div
                    key="mini-tools-content"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "auto", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center gap-[2px] overflow-hidden"
                  >
                    {/* Combined Equalizer + Speed/Pitch Button */}
                    <button
                      ref={effectsToggleRef}
                      type="button"
                      aria-label={t("player.audio_effects") || "Sound & Speed"}
                      title={
                        effectsOpen
                          ? undefined
                          : t("player.audio_effects") || "Sound & Speed"
                      }
                      data-no-tooltip={effectsOpen ? "true" : undefined}
                      className={cn(
                        iconButtonClass,
                        "relative shrink-0",
                        (effectsOpen || effectsActive) &&
                          "!text-text-primary dark:!text-white bg-black/10 dark:bg-white/[0.14]",
                      )}
                      onClick={() => {
                        setVolumeOpen(false);
                        setEffectsPopupStyle(
                          popupStyleFor(effectsToggleRef.current),
                        );
                        setEffectsOpen((v) => !v);
                      }}
                    >
                      <AdwEqualizerIcon size={15} />
                      {effectsActive && (
                        <span className="absolute top-[3px] right-[3px] h-[5px] w-[5px] rounded-full bg-adw-accent" />
                      )}
                    </button>

                    {/* Volume Button */}
                    <button
                      ref={volumeToggleRef}
                      type="button"
                      aria-label={t("player.volume") || "Volume"}
                      data-no-tooltip="true"
                      className={cn(
                        iconButtonClass,
                        "shrink-0",
                        volumeOpen &&
                          "!text-text-primary dark:!text-white bg-black/10 dark:bg-white/[0.14]",
                      )}
                      onClick={() => {
                        setEffectsOpen(false);
                        updateVolumePopupPosition();
                        setVolumeOpen(true);
                        const nextGain =
                          volumeLevel > 0
                            ? 0
                            : lastNonZeroVolumeRef.current || toVolumeGain(0.7);
                        playerEngine.setVolume(nextGain);
                      }}
                      onMouseEnter={handleVolumeMouseEnter}
                      onMouseLeave={handleVolumeMouseLeave}
                      onWheel={handleVolumeWheel}
                    >
                      <AdwVolumeIcon
                        level={volumeLevel}
                        className="h-[15px] w-[15px]"
                      />
                    </button>

                    {/* Queue Button */}
                    <button
                      type="button"
                      aria-label={t("player.queue")}
                      title={t("player.queue")}
                      className={cn(iconButtonClass, "shrink-0")}
                      onClick={() => {
                        onQueueToggle?.();
                      }}
                    >
                      <AdwQueueIcon size={15} />
                    </button>

                    {/* Separator */}
                    <div className="w-[1px] h-[16px] shrink-0 bg-border-primary/40 dark:bg-white/10 ml-[2px] mr-[4px]" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Collapse / Expand Toggle Button */}
              <button
                type="button"
                aria-label={
                  toolsCollapsed
                    ? t("player.expand_tools") || "Развернуть инструменты"
                    : t("player.collapse_tools") || "Свернуть инструменты"
                }
                title={
                  toolsCollapsed
                    ? t("player.expand_tools") || "Развернуть инструменты"
                    : t("player.collapse_tools") || "Свернуть инструменты"
                }
                className={cn(
                  iconButtonClass,
                  "relative text-text-secondary hover:text-text-primary",
                  toolsCollapsed &&
                    hasActiveTools &&
                    "!text-text-primary dark:!text-white",
                )}
                onClick={toggleToolsCollapsed}
              >
                {toolsCollapsed ? (
                  <AdwChevronLeftIcon size={16} />
                ) : (
                  <AdwChevronRightIcon size={16} />
                )}
                {toolsCollapsed && hasActiveTools && (
                  <span className="absolute top-[4px] right-[4px] w-[5px] h-[5px] rounded-full bg-adw-accent" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(MiniPlayer);
