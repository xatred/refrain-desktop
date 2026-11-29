import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePlayerStore } from "../store/playerStore";
import {
  useKawarpEnabled,
  useCoverAsBackground,
} from "../store/visualModeStore";
import { cn } from "@/shared/lib";
import WindowControls from "@/features/navigation/ui/WindowControls";
import { FullscreenTopNotch } from "./FullscreenTopNotch";
import { LyricsNotchStatus } from "./LyricsNotchStatus";
import { useLyricsStore, LyricsProviderIsland } from "@/features/lyrics";
import { AnimatePresence, motion } from "framer-motion";
import { PlayerUiElements } from "./PlayerUiElements";
import { AdwChevronDownIcon, AdwLyricsIcon } from "./AdwaitaPlayerIcons";
import { preloadCoverArt, useCoverSrc } from "@/features/covers";
import KawarpWrapper from "./KawarpWrapper";
import AmbientLayer from "./AmbientLayer";
import { CanvasLyricsView } from "./CanvasLyricsView";
import { useTranslation } from "@/languages";

const KAWARP_FADE_IN_MS = 600;

export interface FullscreenPlayerProps {
  effectsReady?: boolean;
  onClose: () => void;
}

export function FullscreenPlayer({
  effectsReady = true,
  onClose,
}: FullscreenPlayerProps) {
  const { t } = useTranslation();
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const nextCoverUrl = usePlayerStore(
    (s) => s.queue[s.currentIndex + 1]?.coverUrl,
  );
  const coverUrl = currentTrack?.coverUrl;
  const kawarpSrc = useCoverSrc(coverUrl);
  const coverAsBackground = useCoverAsBackground();

  useEffect(() => {
    if (!currentTrack) {
      onClose();
    }
  }, [currentTrack, onClose]);

  const {
    braccatoLyrics,
    lyricsLoading,
    lyricsError,
    plainLyrics,
    instrumental,
    availableProviders,
    currentLyricsTrackId,
  } = useLyricsStore();

  const onError = useCallback((err: Error) => {
    console.error("kawarp load error:", err);
  }, []);

  const kawarpEnabled = useKawarpEnabled();
  const [kawarpShown, setKawarpShown] = useState(false);
  const [kawarpWasEnabled, setKawarpWasEnabled] = useState(kawarpEnabled);
  if (kawarpWasEnabled !== kawarpEnabled) {
    setKawarpWasEnabled(kawarpEnabled);
    setKawarpShown(false);
  }
  const onKawarpLoad = useCallback(() => {
    setTimeout(() => setKawarpShown(true), KAWARP_FADE_IN_MS);
  }, []);

  useEffect(() => {
    void preloadCoverArt(coverUrl);
    void preloadCoverArt(nextCoverUrl);
  }, [coverUrl, nextCoverUrl]);

  const [lyricsVisible, setLyricsVisible] = useState(true);

  const currentTrackId = currentTrack?.id;
  const isMatchingTrack = Boolean(
    currentTrackId && currentLyricsTrackId === currentTrackId,
  );
  const hasLyrics = isMatchingTrack && braccatoLyrics.length > 0;
  const isLyricsActuallyShown = lyricsVisible && hasLyrics;
  const showProviderIsland =
    lyricsVisible &&
    isMatchingTrack &&
    availableProviders.length > (hasLyrics ? 0 : 1);
  const isInstrumental =
    isMatchingTrack &&
    !lyricsLoading &&
    !hasLyrics &&
    !lyricsError &&
    (instrumental || plainLyrics === "[INSTRUMENTAL]");
  const isLyricsLoading = lyricsVisible && !hasLyrics && lyricsLoading;
  const isLyricsMissing =
    lyricsVisible && isMatchingTrack && !hasLyrics && !lyricsLoading;

  return (
    <div
      data-theme="dark"
      className="dark relative h-full w-full overflow-hidden bg-[#1e1e1e] text-white"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[#1e1e1e]" />
        {coverAsBackground &&
          (kawarpSrc || coverUrl) &&
          (!kawarpShown || !kawarpEnabled) && (
            <img
              src={kawarpSrc || coverUrl}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover pointer-events-none"
              style={{
                filter: "blur(64px) saturate(1.3)",
                transform: "scale(1.3)",
              }}
            />
          )}
        {coverAsBackground && effectsReady && kawarpEnabled ? (
          <KawarpWrapper
            src={kawarpSrc}
            onLoad={onKawarpLoad}
            onError={onError}
          />
        ) : null}
        {coverAsBackground && <AmbientLayer trackId={currentTrackId} />}
      </div>

      {coverAsBackground && (
        <div className="absolute inset-0 z-[1] bg-black/40" />
      )}

      <div className="absolute inset-0 z-10 flex pt-14 pb-8 px-8">
        <div className="flex-1 flex flex-col items-center justify-center">
          <PlayerUiElements
            onClose={onClose}
            onCoverDoubleClick={() => setLyricsVisible((v) => !v)}
            layout="vertical"
          />
        </div>

        <div
          className={cn(
            "h-full min-h-0 flex flex-col relative overflow-hidden transition-all duration-300",
            !isLyricsActuallyShown
              ? "grow-0 basis-0 hidden"
              : "flex-1 pl-6 pr-4",
          )}
        >
          <div
            className="flex-1 min-h-0 relative w-full h-full"
            style={{
              display: isLyricsActuallyShown ? "flex" : "none",
            }}
          >
            <AnimatePresence initial={false}>
              {isLyricsActuallyShown && (
                <motion.div
                  key={`lyrics-${currentTrackId}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, pointerEvents: "none" }}
                  transition={{ duration: 0.22, ease: "easeInOut" }}
                  className="absolute inset-0 flex flex-col"
                >
                  <CanvasLyricsView lyrics={braccatoLyrics} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Center Top: Floating Lyrics Island (hidden when lyrics toggled off) */}
      {lyricsVisible && (
        <div className="absolute top-3 left-1/2 z-30 flex -translate-x-1/2 justify-center pointer-events-none">
          <FullscreenTopNotch>
            {showProviderIsland && <LyricsProviderIsland />}
            {isLyricsLoading && <LyricsNotchStatus kind="loading" />}
            {isLyricsMissing && (
              <LyricsNotchStatus
                kind={isInstrumental ? "instrumental" : "missing"}
              />
            )}
          </FullscreenTopNotch>
        </div>
      )}

      {/* Top Left: Close Button (matching reference) */}
      <div className="absolute top-3.5 left-4 z-30">
        <button
          type="button"
          aria-label={t("player.close_fullscreen")}
          onClick={onClose}
          data-no-window-drag
          className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[8px] border-none bg-white/[0.1] hover:bg-white/[0.18] active:bg-white/[0.08] text-white transition-all select-none active:scale-95 shadow-sm"
        >
          <AdwChevronDownIcon size={18} />
        </button>
      </div>

      {/* Top Right: Lyrics Toggle + GNOME Window Controls */}
      <div
        className="absolute top-3.5 right-4 z-30 flex items-center gap-[8px]"
        data-no-window-drag
      >
        {isMatchingTrack && (
          <button
            type="button"
            aria-label={
              lyricsVisible ? "Скрыть текст песни" : "Показать текст песни"
            }
            title={
              lyricsVisible ? "Скрыть текст песни" : "Показать текст песни"
            }
            onClick={() => setLyricsVisible((v) => !v)}
            className={cn(
              "w-[28px] h-[28px] rounded-full flex items-center justify-center transition-all cursor-pointer border-0 active:scale-95 shadow-sm",
              lyricsVisible
                ? "bg-white/[0.18] text-white"
                : "bg-white/[0.08] text-white/50 hover:bg-white/[0.14] hover:text-white",
            )}
          >
            <AdwLyricsIcon className="w-3.5 h-3.5" />
          </button>
        )}
        <WindowControls bare isFullscreen />
      </div>
    </div>
  );
}

export default function PlayerPage() {
  const navigate = useNavigate();
  return <FullscreenPlayer onClose={() => navigate(-1)} />;
}
