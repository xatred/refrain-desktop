import { api, toClientTrack } from "@/shared/api";
import type { PopularItem } from "./usePopularTracks";
import { loadWithRetry, useSessionOwner } from "./sessionAwareLoad";
import { freshFor, useCachedResource } from "@/shared/cache/useCachedResource";
import { refrainDb } from "@/shared/storage";
import { useSavedTracksStore } from "@/features/library/saved/store/savedTracksStore";

export const recentlyPlayedKeys = {
  all: ["recently_played"] as const,
};

const EMPTY_ITEMS: PopularItem[] = [];
const RECENT_POLICY = { isFresh: freshFor(60_000), revalidateOnFocus: true };

async function loadRecentlyPlayed(limit: number): Promise<PopularItem[]> {
  const fetchLimit = Math.min(100, Math.max(limit * 3, 60));
  let entries: { track?: any; context?: any }[] = [];
  try {
    const res = await loadWithRetry(
      () => api.getHistory(undefined, fetchLimit),
      () => true,
    );
    entries = res.items || [];
  } catch {
    entries = [];
  }

  // Fallback to locally cached / saved playback history if server returned nothing or was offline
  if (entries.length === 0) {
    try {
      const audioEntries = await refrainDb.listAudioEntries();
      for (const entry of audioEntries.slice(0, limit)) {
        const record = await refrainDb.getTrack(entry.trackId);
        if (record) {
          entries.push({
            track: {
              id: record.id,
              title: record.title,
              artists: record.artistList?.length
                ? record.artistList.map((a) => a.name).join(", ")
                : record.artists,
              coverUrl: record.coverUrl,
              durationMs: record.durationMs,
              album:
                record.albumId && record.albumTitle
                  ? { id: record.albumId, title: record.albumTitle }
                  : undefined,
            },
          });
        }
      }
    } catch {}

    if (entries.length === 0) {
      const saved = useSavedTracksStore.getState().tracks;
      for (const track of saved.slice(0, limit)) {
        entries.push({
          track: {
            id: track.id,
            title: track.title,
            artists: track.artists,
            coverUrl: track.coverUrl,
            durationMs: track.durationMs,
            album: track.album
              ? { id: track.album.id, title: track.album.title }
              : undefined,
          },
        });
      }
    }
  }

  const seen = new Set<string>();
  const items: PopularItem[] = [];
  for (const entry of entries) {
    if (!entry.track?.id) continue;

    const isAlbum = entry.context?.type === "album";
    const albumId = isAlbum
      ? entry.context?.id || entry.track.album?.id
      : undefined;

    if (albumId) {
      const albumKey = `album:${albumId}`;
      if (seen.has(albumKey)) continue;
      seen.add(albumKey);
      seen.add(`track:${entry.track.id}`);

      const clientTrack = toClientTrack(entry.track);
      items.push({
        type: "album",
        item: {
          id: albumId,
          title: entry.track.album?.title || clientTrack.title,
          artist: clientTrack.artists,
          coverUrl: clientTrack.coverUrl,
          totalTracks: 0,
          albumType: "album",
        },
        playCount: 1,
      });
    } else {
      const trackKey = `track:${entry.track.id}`;
      if (seen.has(trackKey)) continue;
      seen.add(trackKey);

      items.push({
        type: "track",
        item: toClientTrack(entry.track),
        playCount: 1,
      });
    }

    if (items.length >= limit) {
      break;
    }
  }
  return items;
}

export function useRecentlyPlayed(limit = 20) {
  const owner = useSessionOwner();
  const { data, isLoading } = useCachedResource(
    `home:recent:${owner}:${limit}`,
    () => loadRecentlyPlayed(limit),
    RECENT_POLICY,
  );
  return { data: data ?? EMPTY_ITEMS, isLoading };
}
