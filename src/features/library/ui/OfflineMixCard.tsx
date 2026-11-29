import { useEffect, useMemo } from "react";
import {
  AdwShuffleIcon,
  AdwMusicNoteIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { playerEngine } from "@/features/player";
import { useTranslation } from "@/languages";
import { useCachedTracksStore } from "../cached";
import { useLocalTracks } from "../local/hooks/useLocalTracks";
import { useSavedTracks } from "../saved/hooks/useSavedTracks";
import { mergeOfflineTracks } from "../lib/offlineMix";

export default function OfflineMixCard() {
  const { t } = useTranslation();
  const { tracks: saved, isLoading: savedLoading } = useSavedTracks();
  const { tracks: local, isLoading: localLoading } = useLocalTracks();
  const cachedItems = useCachedTracksStore((state) => state.items);
  const cachedLoaded = useCachedTracksStore((state) => state.loaded);
  const loadCached = useCachedTracksStore((state) => state.load);

  useEffect(() => {
    void loadCached();
  }, [loadCached]);

  const tracks = useMemo(
    () =>
      mergeOfflineTracks(
        saved,
        cachedItems.map((item) => item.track),
        local,
      ),
    [saved, cachedItems, local],
  );
  const loading = savedLoading || localLoading || !cachedLoaded;
  const context = t("library.offline_mix.title") || "Вся музыка офлайн";

  if (!loading && tracks.length === 0) return null;

  const playAll = () => {
    if (!tracks.length) return;
    playerEngine.clearQueue();
    void playerEngine.playTrack(tracks[0], tracks, context);
  };

  const shuffle = () => {
    if (!tracks.length) return;
    playerEngine.clearQueue();
    void playerEngine.playShuffled(tracks, context);
  };

  return (
    <div
      onClick={playAll}
      className="group/card flex cursor-pointer flex-col select-none transition-transform duration-200 hover:scale-[1.03] origin-center"
      draggable={false}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-white dark:bg-[#282828] border border-border-primary/60 dark:border-white/[0.08] shadow-sm group-hover/card:shadow-md transition-shadow flex items-center justify-center text-text-primary dark:text-white">
        <AdwMusicNoteIcon className="w-14 h-14 text-text-primary dark:text-white drop-shadow-sm" />
        <button
          type="button"
          aria-label={t("common.shuffle")}
          title={t("common.shuffle")}
          disabled={loading}
          onClick={(event) => {
            event.stopPropagation();
            shuffle();
          }}
          className="absolute right-[10px] bottom-[10px] flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border-0 bg-white text-black shadow-lg transition-all duration-200 opacity-0 group-hover/card:opacity-100 transform translate-y-1 group-hover/card:translate-y-0 hover:scale-105 active:scale-95 disabled:cursor-default disabled:opacity-60"
        >
          <AdwShuffleIcon size={17} />
        </button>
      </div>
      <div className="flex flex-col mt-2">
        <span className="truncate text-[13px] font-bold text-text-primary group-hover/card:text-text-primary">
          {context}
        </span>
        {loading ? (
          <div className="h-[12px] w-[56%] animate-pulse rounded bg-black/10 dark:bg-white/10 mt-0.5" />
        ) : (
          <span className="truncate text-[12px] text-text-secondary mt-0.5">
            {t("common.songs", { count: tracks.length })}
          </span>
        )}
      </div>
    </div>
  );
}
