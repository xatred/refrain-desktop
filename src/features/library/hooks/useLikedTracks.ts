import { useEffect, useSyncExternalStore } from "react";
import { api, getAuthSession, toClientTrack } from "@/shared/api";
import { clientCatalog } from "@/shared/api/clientCatalog";
import { notifyLibraryChanged } from "./usePlaylists";
import type { Track } from "@/shared/types";
import { useSavedTracksStore } from "@/features/library/saved/store/savedTracksStore";
import { usePlayerStore } from "@/features/player/store/playerStore";

type LikedData = { tracks: Track[]; total: number };
const EMPTY: LikedData = { tracks: [], total: 0 };
let cache: LikedData = EMPTY;
let loaded = false;
let fetchedFromServer = false;
let loadFailed = false;
let request: Promise<void> | null = null;
let reloadQueued = false;
const listeners = new Set<() => void>();
let view = { data: cache, isLoading: true, error: false };

const optimisticOverrides = new Map<string, boolean>();
const desiredLikes = new Map<string, boolean>();
const syncingLikes = new Set<string>();
const likeWaiters = new Map<
  string,
  Array<{ resolve: () => void; reject: (error: unknown) => void }>
>();
const likeSettledEpoch = new Map<string, number>();
let likeEpoch = 0;

export const LOCAL_LIKES_KEY = "refrain_local_likes";

const attemptedRepairs = new Set<string>();

function repairCorruptedLikes(tracks: Track[]) {
  if (typeof window === "undefined") return;
  const corrupted = tracks.filter(
    (t) =>
      (!t.title || !t.artists || !t.coverUrl) && !attemptedRepairs.has(t.id),
  );
  if (corrupted.length === 0) return;
  corrupted.forEach((t) => attemptedRepairs.add(t.id));

  setTimeout(async () => {
    let changed = false;
    const current = readLocalLikes();
    for (const item of corrupted) {
      try {
        const snap = await clientCatalog.resolveSnapshot(item.id);
        if (snap && (snap.title || snap.cover?.url)) {
          const idx = current.findIndex((t) => t.id === item.id);
          const artistsStr =
            typeof snap.artists === "string"
              ? snap.artists
              : Array.isArray(snap.artists)
                ? (snap.artists as any[])
                    .map((a) => (typeof a === "string" ? a : a?.name || ""))
                    .filter(Boolean)
                    .join(", ")
                : "";
          const coverStr =
            snap.cover?.url || (idx >= 0 ? current[idx]?.coverUrl : "") || "";
          if (idx >= 0) {
            current[idx] = {
              ...current[idx],
              title: snap.title || current[idx].title || "Unknown Track",
              artists: artistsStr || current[idx].artists || "Unknown Artist",
              coverUrl: coverStr,
              durationMs: snap.durationMs || current[idx].durationMs,
              album: snap.album || current[idx].album,
            };
            changed = true;
          }
        }
      } catch {}
    }
    if (changed) {
      writeLocalLikes(current);
      cache = { tracks: current, total: current.length };
      emit(false);
    }
  }, 200);
}

export function readLocalLikes(): Track[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_LIKES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalLikes(tracks: Track[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_LIKES_KEY, JSON.stringify(tracks));
  } catch {}
}

export function applyRestoredLikesCache(tracks: Track[], replace = false) {
  optimisticOverrides.clear();
  desiredLikes.clear();
  if (!getAuthSession()?.accessToken || replace || !fetchedFromServer) {
    cache = { tracks, total: tracks.length };
  } else {
    const localMap = new Map(tracks.map((t) => [t.id, t]));
    const merged = [...tracks];
    for (const existing of cache.tracks) {
      if (!localMap.has(existing.id)) merged.push(existing);
    }
    cache = { tracks: merged, total: merged.length };
  }
  loaded = true;
  loadFailed = false;
  emit(false);
}

export function getLocalAndSavedTracks(): Track[] {
  return readLocalLikes();
}

export function saveAlbumAndArtistFromTrack(_track: Track) {
  // Deliberate no-op: Liking a track must not synthesize fake artists or albums in user's saved collections
}

function saveLocalLike(trackId: string, trackMeta?: Track) {
  const currentLikes = readLocalLikes();
  const existingIdx = currentLikes.findIndex((t) => t.id === trackId);

  let meta: Track | undefined = trackMeta;
  if (!meta || !meta.title) {
    try {
      const playing = usePlayerStore.getState().currentTrack;
      if (playing?.id === trackId && playing.title) {
        meta = playing;
      }
    } catch {}
  }

  if (!meta || !meta.title) {
    const fromCache = cache.tracks.find((t) => t.id === trackId);
    if (fromCache && fromCache.title) {
      meta = fromCache;
    }
  }

  if (existingIdx >= 0) {
    const existing = currentLikes[existingIdx];
    if (
      meta &&
      meta.title &&
      (!existing.title || !existing.artists || !existing.coverUrl)
    ) {
      currentLikes[existingIdx] = { ...existing, ...meta };
      writeLocalLikes([...currentLikes]);
    }
    return;
  }

  const trackToSave: Track = meta || {
    id: trackId,
    title: "",
    artists: "",
    durationMs: 0,
    playCount: 0,
    coverUrl: "",
  };

  writeLocalLikes([trackToSave, ...currentLikes]);
  if (!trackToSave.title || !trackToSave.coverUrl) {
    // Asynchronously resolve snapshot
    void clientCatalog
      .resolveSnapshot(trackId)
      .then((snapshot) => {
        if (snapshot && (snapshot.title || snapshot.cover?.url)) {
          const artistsStr =
            typeof snapshot.artists === "string"
              ? snapshot.artists
              : Array.isArray(snapshot.artists)
                ? (snapshot.artists as any[])
                    .map((a) => (typeof a === "string" ? a : a?.name || ""))
                    .filter(Boolean)
                    .join(", ")
                : "";
          const coverStr = snapshot.cover?.url || "";
          const updated = readLocalLikes();
          const idx = updated.findIndex((t) => t.id === trackId);
          const resolvedTrack: Track = {
            id: trackId,
            title: snapshot.title || "Unknown Track",
            artists: artistsStr || "Unknown Artist",
            coverUrl: coverStr,
            durationMs: snapshot.durationMs || 0,
            playCount: 0,
            album: snapshot.album,
          };
          if (idx >= 0) {
            updated[idx] = resolvedTrack;
          } else {
            updated.unshift(resolvedTrack);
          }
          writeLocalLikes(updated);
          cache = { tracks: updated, total: updated.length };
          emit(false);
          window.dispatchEvent(new Event("library:changed"));
        }
      })
      .catch(() => {});
  }
}

function removeLocalLike(trackId: string) {
  const currentLikes = readLocalLikes();
  writeLocalLikes(currentLikes.filter((t) => t.id !== trackId));
  try {
    useSavedTracksStore.setState((state) => ({
      tracks: state.tracks.filter((t) => t.id !== trackId),
      records: state.records.filter((r) => r.trackId !== trackId),
    }));
    void window.refrainElectron?.savedTracksRemove?.([trackId]);
  } catch {}
}

function buildView(isLoading: boolean): {
  data: LikedData;
  isLoading: boolean;
  error: boolean;
} {
  const error = loadFailed;
  if (optimisticOverrides.size === 0) return { data: cache, isLoading, error };

  let tracks = cache.tracks.filter(
    (t) => optimisticOverrides.get(t.id) !== false,
  );
  for (const [id, liked] of optimisticOverrides) {
    if (liked && !tracks.some((t) => t.id === id)) {
      const local = readLocalLikes().find((t) => t.id === id);
      const playing = usePlayerStore.getState().currentTrack;
      const meta = local || (playing?.id === id ? playing : undefined);
      tracks = [
        meta ||
          ({
            id,
            title: "",
            artists: "",
            artistId: undefined,
            coverUrl: "",
            durationMs: 0,
            playCount: 0,
          } as Track),
        ...tracks,
      ];
    }
  }
  return { data: { tracks, total: tracks.length }, isLoading, error };
}

function emit(isLoading = false) {
  view = buildView(isLoading);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return view;
}

const SERVER_SNAPSHOT = { data: EMPTY, isLoading: true, error: false };

function load(force = false): Promise<void> {
  if (request) {
    if (force) reloadQueued = true;
    return request;
  }
  const session = getAuthSession();
  const localTracks = getLocalAndSavedTracks();

  if (!session?.accessToken) {
    cache = { tracks: localTracks, total: localTracks.length };
    loaded = true;
    fetchedFromServer = false;
    loadFailed = false;
    emit(false);
    repairCorruptedLikes(localTracks);
    return Promise.resolve();
  }
  if (loaded && !force) return Promise.resolve();

  if (!loaded) emit(true);

  const startEpoch = likeEpoch;
  const owner = session.user?.id ?? null;
  request = (async () => {
    const tracks: Track[] = [];
    let cursor: string | undefined;
    do {
      const page = await api.listLikedTracks(100, cursor);
      tracks.push(
        ...page.items.map(({ track, likedAt }) => ({
          ...toClientTrack(track),
          addedAt: likedAt,
        })),
      );
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
    if ((getAuthSession()?.user?.id ?? null) !== owner) return;

    // Merge with local likes and saved tracks
    const serverMap = new Map(tracks.map((t) => [t.id, t]));
    for (const lt of localTracks) {
      if (!serverMap.has(lt.id)) {
        tracks.push(lt);
      }
    }

    cache = { tracks, total: tracks.length };
    loaded = true;
    fetchedFromServer = true;
    loadFailed = false;
    dropConfirmedOverrides(startEpoch);
  })()
    .catch(() => {
      if ((getAuthSession()?.user?.id ?? null) !== owner) return;
      const fallbackTracks = getLocalAndSavedTracks();
      cache = { tracks: fallbackTracks, total: fallbackTracks.length };
      loaded = true;
      loadFailed = false;
    })
    .finally(() => {
      request = null;
      emit(false);
      if (reloadQueued) {
        reloadQueued = false;
        void load(true);
      }
    });
  return request;
}

function dropConfirmedOverrides(startEpoch: number) {
  for (const id of optimisticOverrides.keys()) {
    if (syncingLikes.has(id)) continue;
    if ((likeSettledEpoch.get(id) ?? 0) > startEpoch) continue;
    optimisticOverrides.delete(id);
    likeSettledEpoch.delete(id);
  }
}

export function isTrackLikedNow(trackId: string): boolean {
  const override = optimisticOverrides.get(trackId);
  if (override !== undefined) return override;
  if (readLocalLikes().some((t) => t.id === trackId)) return true;
  return cache.tracks.some((t) => t.id === trackId);
}

function settleLikeWaiters(trackId: string, error?: unknown) {
  const waiters = likeWaiters.get(trackId) ?? [];
  likeWaiters.delete(trackId);
  for (const waiter of waiters) {
    if (error === undefined) waiter.resolve();
    else waiter.reject(error);
  }
}

async function syncTrackLike(
  trackId: string,
  confirmed: boolean,
  trackMeta?: Track,
) {
  syncingLikes.add(trackId);
  const session = getAuthSession();
  let serverLiked = confirmed;
  let sent = false;
  let failure: unknown;

  try {
    for (;;) {
      const wanted = desiredLikes.get(trackId);
      if (wanted === undefined || wanted === serverLiked) break;
      sent = true;
      if (session?.accessToken) {
        try {
          if (wanted) await api.likeTrack(trackId);
          else await api.unlikeTrack(trackId);
        } catch {
          // Server unreachable; local like succeeds
        }
      }
      serverLiked = wanted;
    }
  } catch (error) {
    failure = error ?? new Error("like sync failed");
  }

  desiredLikes.delete(trackId);
  syncingLikes.delete(trackId);
  likeEpoch += 1;
  likeSettledEpoch.set(trackId, likeEpoch);
  optimisticOverrides.set(trackId, serverLiked);

  if (serverLiked) {
    saveLocalLike(trackId, trackMeta);
    if (!cache.tracks.some((t) => t.id === trackId)) {
      const local = readLocalLikes().find((t) => t.id === trackId);
      const meta = trackMeta ||
        local || {
          id: trackId,
          title: "",
          artists: "",
          durationMs: 0,
          playCount: 0,
          coverUrl: "",
        };
      cache = {
        tracks: [meta, ...cache.tracks],
        total: cache.tracks.length + 1,
      };
    }
  } else {
    removeLocalLike(trackId);
    cache = {
      tracks: cache.tracks.filter((t) => t.id !== trackId),
      total: Math.max(0, cache.total - 1),
    };
  }
  emit(false);
  settleLikeWaiters(trackId, failure);
  if (sent) notifyLibraryChanged();
}

export function setTrackLiked(
  trackId: string,
  liked: boolean,
  trackMeta?: Track,
): Promise<void> {
  const settled = new Promise<void>((resolve, reject) => {
    const waiters = likeWaiters.get(trackId) ?? [];
    waiters.push({ resolve, reject });
    likeWaiters.set(trackId, waiters);
  });
  const confirmed = isTrackLikedNow(trackId);
  desiredLikes.set(trackId, liked);
  optimisticOverrides.set(trackId, liked);
  emit(false);
  if (!syncingLikes.has(trackId))
    void syncTrackLike(trackId, confirmed, trackMeta);
  return settled;
}

export function toggleTrackLike(
  trackId: string,
  trackMeta?: Track,
): {
  liked: boolean;
  settled: Promise<void>;
} {
  const liked = !isTrackLikedNow(trackId);
  return { liked, settled: setTrackLiked(trackId, liked, trackMeta) };
}

export function reloadLikedTracks(): Promise<void> {
  return load(true);
}

export function applyOptimisticLike(trackId: string): () => void {
  const prev = optimisticOverrides.get(trackId);
  optimisticOverrides.set(trackId, true);
  emit(false);
  return () => {
    if (prev === undefined) optimisticOverrides.delete(trackId);
    else optimisticOverrides.set(trackId, prev);
    emit(false);
  };
}

export function applyOptimisticUnlike(trackId: string): () => void {
  const prev = optimisticOverrides.get(trackId);
  optimisticOverrides.set(trackId, false);
  emit(false);
  return () => {
    if (prev === undefined) optimisticOverrides.delete(trackId);
    else optimisticOverrides.set(trackId, prev);
    emit(false);
  };
}

if (typeof window !== "undefined") {
  const handleRefresh = () => {
    void load(true);
  };
  window.addEventListener("library:changed", handleRefresh);
  window.addEventListener("auth:changed", handleRefresh);
}

export const loadLikedTracks = load;
export const subscribeLikedTracks = subscribe;

export function likedTracksSnapshot(): {
  tracks: Track[];
  fromServer: boolean;
} {
  return { tracks: view.data.tracks, fromServer: fetchedFromServer };
}

export function useLikedTracks(_params?: { limit?: number; offset?: number }) {
  const state = useSyncExternalStore(
    subscribe,
    snapshot,
    () => SERVER_SNAPSHOT,
  );
  useEffect(() => {
    void load();
  }, []);
  return state;
}

export function useLikedTrackCount() {
  const { data, isLoading } = useLikedTracks();
  return { data: data.total, isLoading };
}
