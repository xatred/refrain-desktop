import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdwAddIcon,
  AdwCheckIcon,
  AdwMusicNoteIcon,
  AdwRefreshIcon,
  AdwSearchIcon,
} from "@/shared/ui";
import { useTranslation } from "@/languages";
import { Dialog, DialogActions, DialogButton, useToast } from "@/shared/ui";
import { SegmentedControl } from "@/features/settings/ui/controls";
import CoverImage from "@/features/covers/ui/CoverImage";
import { useSearchTracks } from "@/features/search/hooks/useSearchTracks";
import type { Track } from "@/shared/types";
import { useAddPlaylistTracks, useLikedTracks } from "../../hooks";

type SourceTab = "liked" | "search";

interface AddTracksToPlaylistModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playlistId: string;
  playlistTitle: string;
  existingTrackIds: Set<string>;
  onTrackAdded?: (track: Track) => void;
}

export default function AddTracksToPlaylistModal({
  open,
  onOpenChange,
  playlistId,
  playlistTitle,
  existingTrackIds,
  onTrackAdded,
}: AddTracksToPlaylistModalProps) {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [sourceTab, setSourceTab] = useState<SourceTab>("liked");
  const [query, setQuery] = useState("");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [locallyAddedIds, setLocallyAddedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const addTrack = useAddPlaylistTracks();
  const { data: likesData, isLoading: likesLoading } = useLikedTracks({
    limit: 200,
    offset: 0,
  });

  const { tracks: searchedTracks, loading: searchLoading } = useSearchTracks(
    query,
    { enabled: open && sourceTab === "search", debounceMs: 260 },
  );

  useEffect(() => {
    if (!open) {
      setQuery("");
      setAddingId(null);
      setLocallyAddedIds(new Set());
      return;
    }
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [open]);

  const likedFiltered = useMemo(() => {
    const list = likesData?.tracks ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((track) => {
      const artist =
        track.artists || track.artistList?.map((a) => a.name).join(" ") || "";
      return (
        track.title.toLowerCase().includes(q) ||
        artist.toLowerCase().includes(q)
      );
    });
  }, [likesData?.tracks, query]);

  const rows = sourceTab === "liked" ? likedFiltered : searchedTracks;
  const isLoadingRows = sourceTab === "liked" ? likesLoading : searchLoading;

  const handleAdd = async (track: Track) => {
    if (addingId) return;
    setAddingId(track.id);
    try {
      await addTrack.mutateAsync({ playlistId, trackId: track.id });
      setLocallyAddedIds((prev) => {
        const next = new Set(prev);
        next.add(track.id);
        return next;
      });
      onTrackAdded?.(track);
      toast(t("common.added_to_playlist"), "checkmark", {
        description: playlistTitle,
      });
    } catch {
      toast(t("common.error"), "error");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      maxWidth={540}
      className="p-0"
    >
      <div className="flex flex-col max-h-[82vh] overflow-hidden">
        {/* Header */}
        <div className="flex flex-col gap-3 px-5 pt-5 pb-3.5 border-b border-black/[0.06] dark:border-white/[0.07]">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2 className="m-0 text-[16px] font-semibold tracking-tight text-text-primary leading-tight">
              {t("playlist.add_tracks_btn")}
            </h2>
            <p className="m-0 text-[12px] text-text-secondary truncate">
              {playlistTitle}
            </p>
          </div>

          <SegmentedControl
            fullWidth
            value={sourceTab}
            onChange={(next) => {
              setSourceTab(next);
              setTimeout(() => inputRef.current?.focus(), 0);
            }}
            options={[
              { value: "liked", label: t("playlist.tab_liked") },
              { value: "search", label: t("playlist.tab_search") },
            ]}
          />

          <div className="relative flex items-center">
            <AdwSearchIcon
              size={15}
              className="pointer-events-none absolute left-3 text-text-tertiary"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                sourceTab === "liked"
                  ? t("track_search.placeholder_playlist")
                  : t("playlist.search_tracks_placeholder")
              }
              className="w-full h-[36px] rounded-[10px] bg-black/[0.04] dark:bg-[#1a1a1a] border border-black/[0.08] dark:border-white/[0.09] pl-9 pr-3 text-[13px] text-text-primary placeholder:text-text-tertiary outline-none focus:border-adw-accent transition-colors"
            />
          </div>
        </div>

        {/* Track Results */}
        <div className="flex-1 min-h-[280px] max-h-[400px] overflow-y-auto px-3 py-2.5 flex flex-col divide-y divide-black/[0.04] dark:divide-white/[0.05]">
          {isLoadingRows && rows.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-10 text-text-tertiary">
              <AdwRefreshIcon size={20} className="animate-spin" />
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 py-10 px-4 text-center">
              <p className="m-0 text-[13px] font-medium text-text-secondary">
                {sourceTab === "search" && query.trim().length < 2
                  ? t("search.type_to_search")
                  : t("search.no_results")}
              </p>
            </div>
          ) : (
            rows.map((track) => {
              const alreadyAdded =
                existingTrackIds.has(track.id) || locallyAddedIds.has(track.id);
              const isBusy = addingId === track.id;
              const artistLabel =
                track.artists ||
                track.artistList?.map((a) => a.name).join(", ") ||
                "";
              const durationText = track.durationMs
                ? `${Math.floor(track.durationMs / 60000)}:${String(
                    Math.floor((track.durationMs % 60000) / 1000),
                  ).padStart(2, "0")}`
                : null;

              return (
                <div
                  key={track.id}
                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[10px] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="relative size-[40px] shrink-0 overflow-hidden rounded-[8px] bg-fill-subtle border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-text-tertiary">
                      <AdwMusicNoteIcon size={18} />
                      {track.coverUrl ? (
                        <CoverImage
                          src={track.coverUrl}
                          alt={track.title}
                          fill
                          sizes="40px"
                          crossOrigin=""
                          className="object-cover"
                          draggable={false}
                          unoptimized
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col">
                      <span className="truncate text-[13px] font-medium text-text-primary">
                        {track.title}
                      </span>
                      {artistLabel ? (
                        <span className="truncate text-[12px] text-text-secondary">
                          {artistLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {durationText ? (
                      <span className="text-[12px] text-text-tertiary tabular-nums">
                        {durationText}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      disabled={alreadyAdded || Boolean(addingId)}
                      onClick={() => void handleAdd(track)}
                      className={
                        alreadyAdded
                          ? "inline-flex h-[28px] items-center gap-1 rounded-[8px] border-0 bg-adw-accent/15 px-2.5 text-[12px] font-medium text-adw-accent cursor-default"
                          : "inline-flex h-[28px] items-center gap-1 rounded-[8px] border-0 bg-black/[0.06] dark:bg-white/[0.08] hover:bg-adw-accent hover:text-white px-2.5 text-[12px] font-medium text-text-primary transition-colors cursor-pointer disabled:opacity-50"
                      }
                    >
                      {alreadyAdded ? (
                        <>
                          <AdwCheckIcon size={14} />
                          <span>{t("playlist.added_badge")}</span>
                        </>
                      ) : (
                        <>
                          <AdwAddIcon size={14} />
                          <span>
                            {isBusy
                              ? t("common.adding")
                              : t("playlist.add_one_btn")}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-black/[0.06] dark:border-white/[0.07]">
          <DialogActions>
            <DialogButton variant="primary" onClick={() => onOpenChange(false)}>
              {t("common.done")}
            </DialogButton>
          </DialogActions>
        </div>
      </div>
    </Dialog>
  );
}
