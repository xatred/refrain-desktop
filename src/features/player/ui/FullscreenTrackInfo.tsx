import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useIsTrackLiked, useToggleTrackLike } from "@/features/library/hooks";
import { ArtistAvatar, ArtistLink } from "@/features/artist";
import { isLocalTrackId } from "@/shared/media/local";
import { useTranslation } from "@/languages";
import { ScrollableText } from "@/shared/ui";
import { usePlayerStore } from "../store/playerStore";
import { useGlassBlur } from "../store/visualModeStore";
import { cn } from "@/shared/lib";
import { AnimatedLikeButton } from "./AnimatedLikeButton";

interface FullscreenTrackInfoProps {
  onClose?: () => void;
}

export function FullscreenTrackInfo({ onClose }: FullscreenTrackInfoProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const track = usePlayerStore((s) => s.currentTrack);
  const glassBlur = useGlassBlur();

  const isLocal = isLocalTrackId(track?.id);
  const isLiked = useIsTrackLiked(track?.id);
  const toggleLike = useToggleTrackLike();

  const handleLikeToggle = useCallback(() => {
    if (!track) return;
    toggleLike(track.id, track);
  }, [track, toggleLike]);

  return (
    <div className="flex w-full items-center gap-[12px]">
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <ScrollableText
          text={track?.title || ""}
          className="font-montserrat m-0 text-[20px] font-[600] leading-[1.2] tracking-[-0.01em] text-white"
        />
        <p className="font-montserrat m-0 flex min-w-0 items-center gap-[6px] text-label font-[500] text-white/70 leading-snug">
          {track?.explicit && (
            <span
              aria-label="Explicit"
              className="inline-flex h-[18px] w-[18px] shrink-0 -translate-y-px items-center justify-center rounded-[5px] bg-white/70 text-black/80"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                <path
                  d="M2.2 1H7.8V2.4H3.8V4.3H7.2V5.7H3.8V7.6H7.8V9H2.2Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          )}
          {!isLocal && (
            <ArtistAvatar
              artistId={track?.artistId}
              artistList={track?.artistList}
              size={18}
              className="-translate-y-px"
            />
          )}
          <ArtistLink
            name={track?.artists || ""}
            artistId={track?.artistId}
            artistList={track?.artistList}
            plain={isLocal}
            onNavigate={() => {
              if (location.pathname !== "/player") onClose?.();
            }}
            className="truncate text-white/70"
          />
        </p>
      </div>

      {!isLocal && (
        <AnimatedLikeButton
          trackId={track?.id}
          liked={Boolean(isLiked)}
          size={18}
          burstRadius={18}
          ariaLabel={isLiked ? t("common.unlike") : t("common.like")}
          onClick={handleLikeToggle}
          className={cn(
            "h-[36px] w-[36px]",
            isLiked
              ? "bg-white/[0.16] text-white hover:bg-white/[0.24]"
              : "bg-white/[0.06] text-white/70 hover:bg-white/[0.12] hover:text-white",
            glassBlur && "backdrop-blur-xl backdrop-brightness-[1.15]",
          )}
          iconClassName={isLiked ? "!text-white" : "text-white/70"}
        />
      )}
    </div>
  );
}
