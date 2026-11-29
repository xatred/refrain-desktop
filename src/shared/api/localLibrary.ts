import type {
  ApiUserPlaylist,
  ApiUserPlaylistItem,
  ApiTrack,
  Track as ApiTrackBase,
  DailyMixesResponse,
} from "@/shared/contracts";
import { isDerivativeVariant } from "./dailyMixBuilder";

const LOCAL_PLAYLISTS_KEY = "refrain_local_playlists";
const LOCAL_SAVED_PREFIX = "refrain_saved_collection_";
const LOCAL_LIKES_KEY = "refrain_local_likes";

let batchDepth = 0;
let pendingLibraryChanged = false;

function dispatchLibraryChanged(): void {
  if (typeof window === "undefined") return;
  if (batchDepth > 0) {
    pendingLibraryChanged = true;
    return;
  }
  window.dispatchEvent(new Event("library:changed"));
}

function getStoredLikes(): any[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_LIKES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getStoredPlaylists(): ApiUserPlaylist[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_PLAYLISTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredPlaylists(playlists: ApiUserPlaylist[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_PLAYLISTS_KEY, JSON.stringify(playlists));
    dispatchLibraryChanged();
  } catch {}
}

function itemsKey(playlistId: string): string {
  return `refrain_local_pl_items_${playlistId}`;
}

function getStoredItems(playlistId: string): ApiUserPlaylistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(itemsKey(playlistId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredItems(
  playlistId: string,
  items: ApiUserPlaylistItem[],
): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(itemsKey(playlistId), JSON.stringify(items));
  } catch {}
}

export const localLibrary = {
  runBatched<T>(fn: () => T, options?: { notifyOnComplete?: boolean }): T {
    batchDepth += 1;
    try {
      return fn();
    } finally {
      batchDepth -= 1;
      if (batchDepth === 0 && pendingLibraryChanged) {
        pendingLibraryChanged = false;
        if (options?.notifyOnComplete !== false) {
          dispatchLibraryChanged();
        }
      }
    }
  },

  clearPlaylists(): void {
    if (typeof window === "undefined") return;
    for (const pl of getStoredPlaylists()) {
      try {
        localStorage.removeItem(itemsKey(pl.id));
      } catch {}
    }
    saveStoredPlaylists([]);
  },

  clearSavedCollections(type: "albums" | "artists" | "playlists"): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(`${LOCAL_SAVED_PREFIX}${type}`);
      dispatchLibraryChanged();
    } catch {}
  },

  listPlaylists(): ApiUserPlaylist[] {
    return getStoredPlaylists();
  },

  getPlaylist(
    id: string,
  ): { playlist: ApiUserPlaylist; items: ApiUserPlaylistItem[] } | null {
    const playlists = getStoredPlaylists();
    const playlist = playlists.find((p) => p.id === id);
    if (!playlist) return null;
    const items = getStoredItems(id);
    return { playlist, items };
  },

  createPlaylist(input: {
    title: string;
    description?: string;
    isPublic?: boolean;
  }): ApiUserPlaylist {
    const playlists = getStoredPlaylists();
    const now = new Date().toISOString();
    const id = `local_pl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const newPlaylist: ApiUserPlaylist = {
      id,
      title: input.title.trim() || "Новый плейлист",
      description: input.description?.trim() || undefined,
      isPublic: Boolean(input.isPublic),
      createdAt: now,
      updatedAt: now,
      revision: 1,
      trackCount: 0,
      coverUrls: [],
      owner: {
        id: "refrain-local-user",
        username: "refrain",
        displayName: "refrain",
      },
    };
    saveStoredPlaylists([newPlaylist, ...playlists]);
    saveStoredItems(id, []);
    return newPlaylist;
  },

  updatePlaylist(
    id: string,
    input: { title?: string; description?: string | null; isPublic?: boolean },
  ): ApiUserPlaylist | null {
    const playlists = getStoredPlaylists();
    const index = playlists.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const current = playlists[index];
    const updated: ApiUserPlaylist = {
      ...current,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined
        ? {
            description: input.description
              ? input.description.trim()
              : undefined,
          }
        : {}),
      ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
      updatedAt: new Date().toISOString(),
      revision: current.revision + 1,
    };
    playlists[index] = updated;
    saveStoredPlaylists(playlists);
    return updated;
  },

  deletePlaylist(id: string): void {
    const playlists = getStoredPlaylists().filter((p) => p.id !== id);
    saveStoredPlaylists(playlists);
    try {
      localStorage.removeItem(itemsKey(id));
    } catch {}
  },

  addPlaylistTrack(
    playlistId: string,
    track: ApiTrackBase,
  ): ApiUserPlaylistItem {
    const items = getStoredItems(playlistId);
    const now = new Date().toISOString();
    const itemId = `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const apiTrack: ApiTrack = {
      id: track.id,
      title: track.title,
      artists: track.artists,
      durationMs: track.durationMs,
      ...(track.album ? { album: track.album } : {}),
      ...(track.cover ? { cover: track.cover } : {}),
      ...(track.explicit !== undefined ? { explicit: track.explicit } : {}),
    };

    const newItem: ApiUserPlaylistItem = {
      id: itemId,
      track: apiTrack,
      position: items.length,
      addedAt: now,
    };

    const updatedItems = [...items, newItem];
    saveStoredItems(playlistId, updatedItems);

    // Update cover and count on playlist
    const playlists = getStoredPlaylists();
    const plIndex = playlists.findIndex((p) => p.id === playlistId);
    if (plIndex !== -1) {
      const pl = playlists[plIndex];
      const covers = updatedItems
        .map((i) => i.track.cover?.url)
        .filter((c): c is string => Boolean(c))
        .filter((c, idx, arr) => arr.indexOf(c) === idx)
        .slice(0, 4);
      playlists[plIndex] = {
        ...pl,
        trackCount: updatedItems.length,
        coverUrls: covers,
        updatedAt: now,
        revision: pl.revision + 1,
      };
      saveStoredPlaylists(playlists);
    }

    return newItem;
  },

  removePlaylistItem(playlistId: string, itemId: string): void {
    const items = getStoredItems(playlistId).filter((i) => i.id !== itemId);
    const reindexed = items.map((it, idx) => ({ ...it, position: idx }));
    saveStoredItems(playlistId, reindexed);

    const playlists = getStoredPlaylists();
    const plIndex = playlists.findIndex((p) => p.id === playlistId);
    if (plIndex !== -1) {
      const pl = playlists[plIndex];
      const covers = reindexed
        .map((i) => i.track.cover?.url)
        .filter((c): c is string => Boolean(c))
        .filter((c, idx, arr) => arr.indexOf(c) === idx)
        .slice(0, 4);
      playlists[plIndex] = {
        ...pl,
        trackCount: reindexed.length,
        coverUrls: covers,
        updatedAt: new Date().toISOString(),
        revision: pl.revision + 1,
      };
      saveStoredPlaylists(playlists);
    }
  },

  movePlaylistItem(
    playlistId: string,
    itemId: string,
    beforeItemId: string | null,
    _revision: number,
  ): { playlist: ApiUserPlaylist; items: ApiUserPlaylistItem[] } {
    const items = getStoredItems(playlistId);
    const currentIndex = items.findIndex((i) => i.id === itemId);
    if (currentIndex !== -1) {
      const [moved] = items.splice(currentIndex, 1);
      const targetIndex = beforeItemId
        ? items.findIndex((i) => i.id === beforeItemId)
        : items.length;
      items.splice(targetIndex === -1 ? items.length : targetIndex, 0, moved);
      const reindexed = items.map((it, idx) => ({ ...it, position: idx }));
      saveStoredItems(playlistId, reindexed);
    }
    const full = this.getPlaylist(playlistId);
    return (
      full || {
        playlist: {
          id: playlistId,
          title: "",
          isPublic: false,
          createdAt: "",
          updatedAt: "",
          revision: 1,
        },
        items: [],
      }
    );
  },

  listSavedCollections(type: "albums" | "artists" | "playlists"): {
    items: unknown[];
  } {
    if (typeof window === "undefined") return { items: [] };
    try {
      const raw = localStorage.getItem(`${LOCAL_SAVED_PREFIX}${type}`);
      if (!raw) return { items: [] };
      let items: any[] = JSON.parse(raw);
      if (!Array.isArray(items)) return { items: [] };
      if (type === "artists") {
        const clean = items.filter((it) => {
          const id = it?.id || it?.artist?.id || "";
          return typeof id === "string" && !id.startsWith("artist_");
        });
        if (clean.length !== items.length) {
          localStorage.setItem(
            `${LOCAL_SAVED_PREFIX}${type}`,
            JSON.stringify(clean),
          );
          items = clean;
        }
      }
      return { items };
    } catch {
      return { items: [] };
    }
  },

  saveCollection(
    type: "albums" | "artists" | "playlists",
    id: string,
    snapshot?: Record<string, unknown>,
  ): void {
    if (typeof window === "undefined") return;
    try {
      const list = this.listSavedCollections(type).items as Record<
        string,
        unknown
      >[];
      const singular =
        type === "albums"
          ? "album"
          : type === "artists"
            ? "artist"
            : "playlist";
      if (
        !list.some((it) => it.id === id || (it[singular] as any)?.id === id)
      ) {
        const entry = {
          id,
          [singular]: snapshot || { id },
          ...snapshot,
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem(
          `${LOCAL_SAVED_PREFIX}${type}`,
          JSON.stringify([entry, ...list]),
        );
        dispatchLibraryChanged();
      }
    } catch {}
  },

  removeCollection(type: "albums" | "artists" | "playlists", id: string): void {
    if (typeof window === "undefined") return;
    try {
      const list = this.listSavedCollections(type).items as Record<
        string,
        unknown
      >[];
      const singular =
        type === "albums"
          ? "album"
          : type === "artists"
            ? "artist"
            : "playlist";
      const filtered = list.filter(
        (it) => it.id !== id && (it[singular] as any)?.id !== id,
      );
      localStorage.setItem(
        `${LOCAL_SAVED_PREFIX}${type}`,
        JSON.stringify(filtered),
      );
      dispatchLibraryChanged();
    } catch {}
  },

  getLibraryPoolForMixes(): ApiTrack[] {
    const likes = getStoredLikes();
    const rawTracks: any[] = [...(Array.isArray(likes) ? likes : [])];
    const seen = new Set(rawTracks.map((t) => t?.id).filter(Boolean));
    for (const pl of getStoredPlaylists()) {
      for (const item of getStoredItems(pl.id)) {
        if (item.track?.id && !seen.has(item.track.id)) {
          seen.add(item.track.id);
          rawTracks.push(item.track);
        }
      }
    }

    return rawTracks
      .filter(
        (t) =>
          t &&
          typeof t.id === "string" &&
          t.id.length > 0 &&
          !t.id.startsWith("local_") &&
          !t.id.startsWith("local:"),
      )
      .map((t: any): ApiTrack => {
        const artList = Array.isArray(t.artistList)
          ? t.artistList
              .map((a: any) => ({
                id: a.id || "unknown",
                name: (a.name || "").trim(),
              }))
              .filter((a: any) => a.name)
          : Array.isArray(t.artists)
            ? t.artists
                .map((a: any) => ({
                  id: a.id || "unknown",
                  name: (a.name || "").trim(),
                }))
                .filter((a: any) => a.name)
            : [];
        const artStr = typeof t.artists === "string" ? t.artists : "";
        const coverUrl = t.cover?.url || t.coverUrl;
        return {
          id: t.id,
          title: t.title || "Track",
          artists: artList.length
            ? artList
            : artStr
                .split(",")
                .map((name: string, i: number) => ({
                  id: `artist_${i}`,
                  name: name.trim(),
                }))
                .filter((a: { id: string; name: string }) => a.name),
          durationMs: t.durationMs || 0,
          ...(t.album ? { album: t.album } : {}),
          ...(coverUrl
            ? { cover: { url: coverUrl, width: 300, height: 300 } }
            : {}),
        };
      });
  },

  getSeedTracksForMixes(limit = 4): ApiTrack[] {
    const shuffled = this.getLibraryPoolForMixes();
    if (shuffled.length === 0) return [];

    const daySeedStr = new Date().toISOString().slice(0, 10);
    let s = 2166136261;
    for (let i = 0; i < daySeedStr.length; i++) {
      s ^= daySeedStr.charCodeAt(i);
      s = Math.imul(s, 16777619);
    }
    for (let i = shuffled.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      const tmp = shuffled[i]!;
      shuffled[i] = shuffled[j]!;
      shuffled[j] = tmp;
    }

    const picked: ApiTrack[] = [];
    const usedIds = new Set<string>();
    const usedArtists = new Set<string>();

    // First pass: clean original tracks from distinct primary artists
    for (const track of shuffled) {
      if (isDerivativeVariant(track.title)) continue;
      const artist = (track.artists[0]?.name || "").toLowerCase();
      if (artist && usedArtists.has(artist)) continue;
      if (artist) usedArtists.add(artist);
      usedIds.add(track.id);
      picked.push(track);
      if (picked.length >= limit) return picked;
    }

    // Second pass: any distinct primary artist (if user mostly saved edits)
    for (const track of shuffled) {
      if (usedIds.has(track.id)) continue;
      const artist = (track.artists[0]?.name || "").toLowerCase();
      if (artist && usedArtists.has(artist)) continue;
      if (artist) usedArtists.add(artist);
      usedIds.add(track.id);
      picked.push(track);
      if (picked.length >= limit) return picked;
    }

    // Third pass: fill remaining slots with other distinct tracks
    for (const track of shuffled) {
      if (usedIds.has(track.id)) continue;
      usedIds.add(track.id);
      picked.push(track);
      if (picked.length >= limit) break;
    }

    return picked;
  },

  synthesizeDailyMixes(): DailyMixesResponse {
    const likes = getStoredLikes();
    if (!likes || likes.length === 0) {
      return { generatedAt: new Date().toISOString(), items: [] };
    }

    const toApiTrack = (t: any): ApiTrack => {
      const artList = Array.isArray(t.artistList)
        ? t.artistList
            .map((a: any) => ({
              id: a.id || "unknown",
              name: (a.name || "").trim(),
            }))
            .filter((a: any) => a.name)
        : [];
      const artStr = typeof t.artists === "string" ? t.artists : "";
      return {
        id: t.id,
        title: t.title || "Track",
        artists: artList.length
          ? artList
          : artStr
              .split(",")
              .map((name: string, i: number) => ({
                id: `artist_${i}`,
                name: name.trim(),
              }))
              .filter((a: { id: string; name: string }) => a.name),
        durationMs: t.durationMs || 0,
        ...(t.album ? { album: t.album } : {}),
        ...(t.coverUrl
          ? { cover: { url: t.coverUrl, width: 300, height: 300 } }
          : {}),
      };
    };

    const extractArtists = (track: ApiTrack): string[] =>
      track.artists.map((a) => a.name.trim()).filter(Boolean);

    const uniqueArtists = (tracks: ApiTrack[], limit = 5): string[] => {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const track of tracks) {
        for (const name of extractArtists(track)) {
          const key = name.toLowerCase();
          if (key === "unknown" || seen.has(key)) continue;
          seen.add(key);
          out.push(name);
          if (out.length >= limit) return out;
        }
      }
      return out;
    };

    // Deterministic daily PRNG so mixes stay stable within the day and rotate daily
    const daySeedStr = new Date().toISOString().slice(0, 10);
    let baseSeed = 2166136261;
    for (let i = 0; i < daySeedStr.length; i++) {
      baseSeed ^= daySeedStr.charCodeAt(i);
      baseSeed = Math.imul(baseSeed, 16777619);
    }

    const seededShuffle = <T>(arr: T[], salt: number): T[] => {
      const copy = [...arr];
      let s = (baseSeed ^ Math.imul(salt + 1, 2654435761)) >>> 0;
      for (let i = copy.length - 1; i > 0; i--) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const j = s % (i + 1);
        const tmp = copy[i]!;
        copy[i] = copy[j]!;
        copy[j] = tmp;
      }
      return copy;
    };

    const allTracks = likes.filter((t) => t && t.id).map(toApiTrack);
    if (allTracks.length === 0) {
      return { generatedAt: new Date().toISOString(), items: [] };
    }

    const usedCovers = new Set<string>();
    const pickDistinctCover = (tracks: ApiTrack[]) => {
      const fresh = tracks.find(
        (t) => t.cover?.url && !usedCovers.has(t.cover.url),
      )?.cover;
      const chosen = fresh ?? tracks.find((t) => t.cover)?.cover;
      if (chosen?.url) usedCovers.add(chosen.url);
      return chosen;
    };

    const items: DailyMixesResponse["items"] = [];
    const mix1Tracks = seededShuffle(allTracks, 0).slice(0, 20);
    const mix1Artists = uniqueArtists(mix1Tracks, 4);
    items.push({
      id: "daily-mix-1",
      title: "Daily Mix 1",
      description: `Подборка на основе любимых треков: ${mix1Artists.slice(0, 3).join(", ")}`,
      clusterArtists: mix1Artists,
      trackCount: mix1Tracks.length,
      cover: pickDistinctCover(mix1Tracks),
      tracks: mix1Tracks,
    });

    // Build up to 5 additional artist-clustered mixes from liked tracks
    const byArtist = new Map<string, { name: string; tracks: ApiTrack[] }>();
    for (const track of allTracks) {
      const primary = extractArtists(track)[0] || "Various";
      const key = primary.toLowerCase();
      const bucket = byArtist.get(key);
      if (bucket) {
        bucket.tracks.push(track);
      } else {
        byArtist.set(key, { name: primary, tracks: [track] });
      }
    }

    const clusters = seededShuffle(Array.from(byArtist.values()), 7).sort(
      (a, b) => b.tracks.length - a.tracks.length,
    );

    if (clusters.length >= 2) {
      const maxExtra = Math.min(3, clusters.length);
      const grouped: ApiTrack[][] = Array.from({ length: maxExtra }, () => []);
      for (let i = 0; i < clusters.length; i++) {
        grouped[i % maxExtra]!.push(...clusters[i]!.tracks);
      }

      for (let i = 0; i < grouped.length; i++) {
        const mixTracks = seededShuffle(grouped[i]!, i + 1).slice(0, 20);
        if (mixTracks.length === 0) continue;
        const artists = uniqueArtists(mixTracks, 4);
        const mixNum = i + 2;
        items.push({
          id: `daily-mix-${mixNum}`,
          title: `Daily Mix ${mixNum}`,
          description: `Микс из лайков: ${artists.slice(0, 3).join(", ")}`,
          clusterArtists: artists,
          trackCount: mixTracks.length,
          cover: pickDistinctCover(mixTracks),
          tracks: mixTracks,
        });
      }
    }

    return { generatedAt: new Date().toISOString(), items };
  },
};
