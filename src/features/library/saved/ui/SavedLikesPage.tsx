import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { useNavigate } from "react-router-dom";
import { useVirtualizer } from "@tanstack/react-virtual";
import { playerEngine, SongCardWithMenu } from "@/features/player";
import {
  AdwHeartIcon,
  AdwPlayIcon,
  AdwShuffleIcon,
  AdwChevronLeftIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { useTranslation } from "@/languages";
import type { Track } from "@/shared/types";
import {
  EntityHero,
  HERO_BUTTON_CLASS,
  HeroMeta,
  HERO_GLASS_BUTTON_CLASS,
  HERO_GLASS_CLASS,
  HeroSubtitle,
  HERO_TITLE_CLASS,
  ListPanel,
} from "@/shared/ui";
import Button from "@/shared/ui/Button";
import { cn } from "@/shared/lib";
import {
  TrackSearchEmpty,
  TrackSearchField,
  useTrackSearch,
} from "../../ui/TrackSearch";
import { TrackSortMenu, useTrackSort } from "../../ui/TrackSort";
import { useLikesCover } from "../../hooks/useLikesCover";
import {
  formatTotalDuration,
  formatTrackDuration,
} from "../../local/lib/formatLocalDurations";
import { useLikedTracks } from "../../hooks/useLikedTracks";

const PAGE_KEY = "saved-likes";
const ROW_HEIGHT = 64;
const SANS_FONT = { fontFamily: "var(--font-sf)" };

const SavedTrackRow = memo(function SavedTrackRow({
  track,
  queue,
  context,
  highlight,
  top,
}: {
  track: Track;
  queue: Track[];
  context: string;
  highlight?: string;
  top: number;
}) {
  const play = useCallback(
    () => void playerEngine.playTrack(track, queue, context),
    [track, queue, context],
  );
  return (
    <div
      className="absolute left-0 top-0 w-full"
      style={{ height: ROW_HEIGHT, transform: `translateY(${top}px)` }}
    >
      <SongCardWithMenu
        id={track.id}
        title={track.title}
        artists={track.artists}
        artistId={track.artistId}
        artistList={track.artistList}
        coverUrl={track.coverUrl}
        duration={formatTrackDuration(track.durationMs)}
        durationMs={track.durationMs}
        highlight={highlight}
        onPlay={play}
      />
    </div>
  );
});

function SavedTrackList({
  entries,
  queue,
  context,
  highlight,
  scrollRef,
}: {
  entries: { track: Track; index: number }[];
  queue: Track[];
  context: string;
  highlight?: string;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);

  useLayoutEffect(() => {
    if (listRef.current) setScrollMargin(listRef.current.offsetTop);
  }, [entries.length]);

  const virtualizer = useVirtualizer({
    count: entries.length,
    scrollMargin,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 20,
    getItemKey: (index) => entries[index]?.track.id ?? index,
  });

  return (
    <div
      ref={listRef}
      className="relative"
      style={{ height: virtualizer.getTotalSize() }}
    >
      {virtualizer.getVirtualItems().map((row) => {
        const entry = entries[row.index];
        if (!entry) return null;
        return (
          <SavedTrackRow
            key={entry.track.id}
            track={entry.track}
            queue={queue}
            context={context}
            highlight={highlight}
            top={row.start - scrollMargin}
          />
        );
      })}
    </div>
  );
}

interface SavedTracksViewProps {
  pageKey: string;
  title: string;
  subtitle: string;
  cover: string;
  tracks: Track[];
  isLoading: boolean;
  emptyTitle: string;
  emptySubtitle: string;
  embedded?: boolean;
}

export function SavedTracksView({
  pageKey,
  title,
  subtitle,
  cover: _cover,
  tracks,
  isLoading,
  emptyTitle,
  emptySubtitle,
  embedded = false,
}: SavedTracksViewProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);

  const sort = useTrackSort(tracks, pageKey);
  const search = useTrackSearch(sort.sorted, pageKey);
  const entries = useMemo(
    () =>
      search.matches ?? sort.sorted.map((track, index) => ({ track, index })),
    [search.matches, sort.sorted],
  );
  const context = title;
  const empty = tracks.length === 0;
  const totalDurationMs = useMemo(
    () => tracks.reduce((sum, track) => sum + (track.durationMs || 0), 0),
    [tracks],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, [search.activeQuery, sort.option]);

  const playAll = useCallback(() => {
    if (!sort.sorted.length) return;
    playerEngine.clearQueue();
    void playerEngine.playTrack(sort.sorted[0], sort.sorted, context);
  }, [sort.sorted, context]);

  const shuffle = useCallback(() => {
    if (!sort.sorted.length) return;
    playerEngine.clearQueue();
    void playerEngine.playShuffled(sort.sorted, context);
  }, [sort.sorted, context]);

  const submitSearch = useCallback(() => {
    const first = search.matches?.[0];
    if (first) void playerEngine.playTrack(first.track, sort.sorted, context);
  }, [search.matches, sort.sorted, context]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent">
      <div
        ref={scrollRef}
        data-no-window-drag
        className={cn(
          "relative z-10 box-border flex h-full w-full min-h-0 flex-col overflow-x-hidden overflow-y-auto overscroll-contain",
          embedded
            ? "pt-6 pb-(--page-inset-bottom) px-7"
            : "pt-(--page-inset-top) pb-(--page-inset-bottom)",
        )}
      >
        <div className={cn("shrink-0", !embedded && "px-[16px] pt-[8px]")}>
          <EntityHero
            coverClassName="bg-transparent border-0"
            headerAction={
              !embedded ? (
                <button
                  type="button"
                  onClick={() => navigate("/library")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-[13px] font-medium text-text-secondary hover:text-text-primary bg-black/5 dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/[0.1] transition-colors border-0 cursor-pointer select-none"
                >
                  <AdwChevronLeftIcon className="w-4 h-4" />
                  <span>{t("navigation.library") || "Библиотека"}</span>
                </button>
              ) : undefined
            }
            cover={
              <div className="h-full w-full select-none rounded-[14px] bg-fill-subtle border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center shadow-xs">
                <AdwHeartIcon
                  filled
                  className="w-14 h-14 text-text-primary drop-shadow-sm"
                />
              </div>
            }
            title={<h1 className={HERO_TITLE_CLASS}>{title}</h1>}
            subtitle={<HeroSubtitle text={subtitle} />}
            meta={
              <HeroMeta
                items={[
                  t("common.songs", { count: tracks.length }),
                  ...(totalDurationMs > 0
                    ? [formatTotalDuration(totalDurationMs, t)]
                    : []),
                ]}
              />
            }
            actions={
              <>
                <Button
                  variant="primary"
                  onClick={playAll}
                  disabled={empty}
                  className={`${HERO_BUTTON_CLASS} px-[22px] !bg-adw-accent hover:!bg-adw-accent-hover active:!bg-adw-accent-active !text-white !border-0 shadow-xs`}
                >
                  <AdwPlayIcon size={16} />
                  <span>{t("common.play_all")}</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={shuffle}
                  disabled={empty}
                  className={`${HERO_BUTTON_CLASS} ${HERO_GLASS_BUTTON_CLASS} !w-[52px] !p-0 text-text-primary`}
                  title={t("common.shuffle")}
                >
                  <AdwShuffleIcon size={18} />
                </Button>
              </>
            }
            trailingActions={
              <>
                <TrackSearchField
                  search={search}
                  totalCount={tracks.length}
                  placeholder={t("track_search.placeholder_playlist")}
                  onSubmit={submitSearch}
                  className={HERO_GLASS_CLASS}
                />
                <TrackSortMenu sort={sort} disabled={tracks.length < 2} />
              </>
            }
          />
        </div>

        <ListPanel className={embedded ? "!mx-0" : undefined}>
          {isLoading ? null : empty ? (
            <div
              className="flex min-h-[280px] flex-col items-center justify-center gap-[14px] text-center"
              style={SANS_FONT}
            >
              <AdwHeartIcon size={40} className="text-border-alpha-33" />
              <div className="flex flex-col gap-[4px]">
                <p className="m-0 text-title font-[500] text-text-primary">
                  {emptyTitle}
                </p>
                <p className="m-0 max-w-[360px] text-body text-text-tertiary">
                  {emptySubtitle}
                </p>
              </div>
            </div>
          ) : search.matches && search.matches.length === 0 ? (
            <TrackSearchEmpty
              query={search.activeQuery}
              onClear={() => search.setQuery("")}
            />
          ) : (
            <SavedTrackList
              entries={entries}
              queue={sort.sorted}
              context={context}
              highlight={search.activeQuery || undefined}
              scrollRef={scrollRef}
            />
          )}
        </ListPanel>
      </div>
    </div>
  );
}

export default function SavedLikesPage({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const { t } = useTranslation();
  const likesCover = useLikesCover();
  const { data, isLoading } = useLikedTracks();
  const tracks = data?.tracks ?? [];
  return (
    <SavedTracksView
      embedded={embedded}
      pageKey={PAGE_KEY}
      title={t("library.liked_songs")}
      subtitle={t("library.saved.subtitle")}
      cover={likesCover}
      tracks={tracks}
      isLoading={isLoading}
      emptyTitle={t("library.saved.empty_title")}
      emptySubtitle={t("library.saved.empty_subtitle")}
    />
  );
}
