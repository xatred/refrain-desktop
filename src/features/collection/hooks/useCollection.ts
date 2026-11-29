import { useEffect, useState } from "react";
import { api, mediaUrl, toClientTrack } from "@/shared/api";
import { clientCatalog } from "@/shared/api/clientCatalog";
import { queryCache } from "@/shared/cache/queryCache";
import type { Track } from "@/shared/types";
import { YOUTUBE_THUMBNAIL_HOST } from "@/shared/youtube";
import { searchRaw } from "@/shared/youtube/innertube/innertubeSearch";
import { getDailyMixArtists } from "@/features/home/hooks/useDailyMixes";

export interface CollectionPageData {
  type?: "playlist" | "album";
  title: string;
  author?: string;
  artists?: { id: string; name: string }[];
  description?: string;
  year?: number;
  coverUrl: string;
  tracks: Track[];
  isDailyMix?: boolean;
}

const COLLECTION_STALE_MS = 5 * 60 * 1000;

async function loadCollection(
  type: string,
  id: string,
): Promise<CollectionPageData> {
  const decodedId = id ? decodeURIComponent(id) : "";
  const isDailyMix =
    decodedId.startsWith("daily-mix") ||
    decodedId.startsWith("mix-") ||
    id.startsWith("daily-mix") ||
    id.startsWith("mix-");

  if (type === "playlist" && isDailyMix) {
    const mixesRes = await api.getDailyMixes();
    const found = mixesRes.items?.find(
      (m) => m.id === id || m.id === decodedId,
    );
    if (found) {
      const clientTracks = (found.tracks || []).map((t) => toClientTrack(t));
      const primaryCover = found.cover?.url
        ? mediaUrl(found.cover.url)
        : clientTracks[0]?.coverUrl || clientTracks[1]?.coverUrl || "";
      const computedArtists = getDailyMixArtists(
        found.clusterArtists,
        clientTracks,
        4,
      );
      const formatted: CollectionPageData = {
        type: "playlist",
        title: found.title,
        author:
          computedArtists.length > 0 ? computedArtists.join(", ") : "Daily Mix",
        description: found.description,
        coverUrl: primaryCover,
        tracks: clientTracks,
        isDailyMix: true,
      };
      return formatted;
    }
  }

  if (
    type === "album" &&
    (id.startsWith("apple:") || decodedId.startsWith("apple:"))
  ) {
    const raw = decodedId.startsWith("apple:")
      ? decodedId.slice(6)
      : id.slice(6);
    const parts = raw.split(":::");
    const albumTitle = decodeURIComponent(parts[0] || "");
    const artistName = decodeURIComponent(parts[1] || "");
    const customCover = decodeURIComponent(parts[2] || "");

    try {
      const searchResults = await searchRaw(
        `${artistName} ${albumTitle}`,
        "album",
      );
      const matched = searchResults.find((r) => r.type === "album");
      if (matched && matched.type === "album") {
        const fullAlbum = await clientCatalog.getAlbum(matched.id, () =>
          api.getAlbum(matched.id),
        );
        if (fullAlbum && fullAlbum.tracks?.length) {
          const clientTracks = fullAlbum.tracks.map((t) => toClientTrack(t));
          return {
            type: "album",
            title: fullAlbum.title || albumTitle,
            author: artistName,
            artists: fullAlbum.artists,
            coverUrl:
              customCover ||
              (fullAlbum.cover
                ? mediaUrl(fullAlbum.cover.url)
                : clientTracks[0]?.coverUrl || ""),
            tracks: clientTracks,
            year: fullAlbum.year,
            description: (fullAlbum as any).description,
          };
        }
      }
    } catch {}

    try {
      const trackResults = await searchRaw(
        `${artistName} ${albumTitle}`,
        "track",
      );
      const tracks = trackResults
        .filter(
          (t): t is Extract<typeof t, { type: "track" }> => t.type === "track",
        )
        .slice(0, 25)
        .map((t) => toClientTrack(t));
      return {
        type: "album",
        title: albumTitle,
        author: artistName,
        coverUrl: customCover,
        tracks,
      };
    } catch {
      return {
        type: "album",
        title: albumTitle,
        author: artistName,
        coverUrl: customCover,
        tracks: [],
      };
    }
  }

  const collection =
    type === "playlist" ? await api.getPlaylist(id) : await api.getAlbum(id);

  if (
    (collection as any).playlist &&
    Array.isArray((collection as any).items)
  ) {
    const userPlaylist = (collection as any).playlist;
    const userItems = (collection as any).items as any[];
    const covers = userItems
      .map((i) => (i.track?.cover ? mediaUrl(i.track.cover.url) : ""))
      .filter(Boolean)
      .filter((url, idx, arr) => arr.indexOf(url) === idx)
      .slice(0, 4);
    const tracks: Track[] = userItems.map((item) => toClientTrack(item.track));
    const ownerName =
      userPlaylist.owner?.displayName || userPlaylist.owner?.username || "";
    const formatted: CollectionPageData = {
      type: "playlist",
      title: userPlaylist.title,
      author: ownerName || undefined,
      description: userPlaylist.description || undefined,
      coverUrl: covers[0] || "",
      tracks,
    };
    return formatted;
  }

  const collectionCoverUrl = collection.cover
    ? mediaUrl(collection.cover.url)
    : "";
  const tracks = (collection.tracks || []).map((t: any) => {
    const clientTrack = toClientTrack(t);
    let updated = clientTrack;
    if (collection.type === "album") {
      const albumData = {
        id: decodedId,
        title: collection.title,
      };
      updated = {
        ...updated,
        album: updated.album?.id ? updated.album : albumData,
      };
      if (
        collectionCoverUrl &&
        (!updated.coverUrl || updated.coverUrl.includes(YOUTUBE_THUMBNAIL_HOST))
      ) {
        updated = { ...updated, coverUrl: collectionCoverUrl };
      }
    }
    return updated;
  });

  const formatted: CollectionPageData = {
    type: collection.type,
    title: collection.title,
    author: collection.type === "playlist" ? collection.author : undefined,
    artists: collection.type === "album" ? collection.artists : undefined,
    description: (collection as any).description,
    year: collection.year,
    coverUrl: collectionCoverUrl,
    tracks,
  };
  return formatted;
}

export function prefetchCollection(type: string, id: string): void {
  const cacheKey = `collection:${type}:${id}`;
  if (queryCache.get(cacheKey)) return;
  void queryCache
    .fetchWithSwr(cacheKey, () => loadCollection(type, id), {
      staleTimeMs: COLLECTION_STALE_MS,
    })
    .catch(() => undefined);
}

export function useCollection(type: string | null, id: string | null) {
  const cacheKey = type && id ? `collection:${type}:${id}` : null;
  const cached = cacheKey
    ? queryCache.get<CollectionPageData>(cacheKey)
    : undefined;
  const [data, setData] = useState<CollectionPageData | null>(cached ?? null);
  const [loading, setLoading] = useState<boolean>(
    !cached && Boolean(type && id),
  );

  useEffect(() => {
    if (!type || !id || !cacheKey) {
      setData(null);
      setLoading(false);
      return;
    }

    const initial = queryCache.get<CollectionPageData>(cacheKey);
    if (initial) {
      setData(initial);
      setLoading(false);
    } else {
      setData(null);
      setLoading(true);
    }

    let active = true;

    const unsubscribe = queryCache.subscribe<CollectionPageData>(
      cacheKey,
      (updated) => {
        if (active) {
          setData(updated);
          setLoading(false);
        }
      },
    );

    void queryCache
      .fetchWithSwr(cacheKey, () => loadCollection(type, id), {
        staleTimeMs: COLLECTION_STALE_MS,
      })
      .then(({ data: result }) => {
        if (active) {
          setData(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active && !queryCache.get(cacheKey)) {
          setData(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [type, id, cacheKey]);

  return { data, loading };
}
