import { api, toClientTrack } from "@/shared/api";
import { isDerivativeVariant } from "@/shared/api/dailyMixBuilder";
import {
  findSuspectAiArtistIds,
  isAiOrSlopText,
  isAiOrSlopTrack,
} from "@/shared/media/aiMusicFilter";
import { readLocalLikes } from "@/features/library/hooks/useLikedTracks";
import { useSavedTracksStore } from "@/features/library/saved/store/savedTracksStore";
import { localLibrary } from "@/shared/api/localLibrary";
import { refrainDb } from "@/shared/storage";
import type { Track, TrackArtist } from "@/shared/types";

export interface FavoriteArtistRef {
  id?: string;
  name: string;
  weight: number;
}

export interface DiscoveredAlbumCandidate {
  id: string;
  title: string;
  artist: string;
  artistList?: TrackArtist[];
  coverUrl: string;
  score: number;
}

export interface TasteGraphResult {
  radioTracks: Track[];
  relatedArtists: Array<{ id?: string; name: string; score: number }>;
  discoveredAlbums: DiscoveredAlbumCandidate[];
}

const PLACEHOLDER_ARTISTS = new Set([
  "unknown",
  "unknown artist",
  "various artists",
  "неизвестен",
  "неизвестный исполнитель",
]);

const HOME_SPAM_RE =
  /\b(ai\s*music|ai\s*cover|suno|udio|fnf|friday\s*night\s*funkin|skibidi|type\s*beat|free\s*for\s*profit|royalty\s*free|no\s*copyright|ncs\s*release|podcast|episode|reaction|tutorial|lesson|full\s*album|greatest\s*hits|best\s*of|top\s*hits|mega\s*mix|mashup|non\s*stop|подборка|сборник|дискография|jukebox|tribute|ringtone|afrobeats?|amapiano)\b/i;

function isValidArtistName(name: string): boolean {
  const clean = name.trim();
  if (clean.length <= 1) return false;
  if (clean.startsWith("artist_")) return false;
  if (PLACEHOLDER_ARTISTS.has(clean.toLowerCase())) return false;
  if (HOME_SPAM_RE.test(clean) || isAiOrSlopText(clean)) return false;
  return true;
}

function isVerifiedArtistId(id?: string): boolean {
  if (!id) return false;
  const clean = id.trim();
  return Boolean(
    clean &&
    clean !== "unknown" &&
    !clean.startsWith("artist_") &&
    clean.length >= 2,
  );
}

function splitArtistNames(raw: string): string[] {
  return raw
    .split(/[,&/]|(?:feat\.?|ft\.?)\s+/i)
    .map((part) => part.trim())
    .filter(isValidArtistName);
}

function extractTrackArtists(
  track: Pick<Track, "artists" | "artistId" | "artistList">,
): Array<{
  id?: string;
  name: string;
}> {
  if (Array.isArray(track.artistList) && track.artistList.length > 0) {
    return track.artistList
      .filter((a) => a?.name && isValidArtistName(a.name))
      .map((a) => ({
        id: isVerifiedArtistId(a.id) ? a.id : undefined,
        name: a.name.trim(),
      }));
  }

  const raw =
    typeof track.artists === "string"
      ? track.artists
      : Array.isArray(track.artists)
        ? (track.artists as any[])
            .map((a) => (typeof a === "string" ? a : a?.name || ""))
            .filter(Boolean)
            .join(", ")
        : "";

  const names = splitArtistNames(raw);
  return names.map((name, idx) => ({
    id:
      idx === 0 && isVerifiedArtistId(track.artistId)
        ? track.artistId
        : undefined,
    name,
  }));
}

function isCatalogTrackId(id?: string): boolean {
  return Boolean(
    id &&
    !id.startsWith("local_") &&
    !id.startsWith("local:") &&
    id.trim().length > 0,
  );
}

export async function getUserSeedTracks(): Promise<Track[]> {
  const cleanOriginals: Track[] = [];
  const variantFallbacks: Track[] = [];
  const seenIds = new Set<string>();

  const addTrack = (t: Track | undefined | null) => {
    if (!t || !isCatalogTrackId(t.id) || !t.title || seenIds.has(t.id)) return;
    seenIds.add(t.id);
    if (isDerivativeVariant(t.title)) {
      variantFallbacks.push(t);
    } else {
      cleanOriginals.push(t);
    }
  };

  // 1. Local & account liked tracks (primary explicit preference)
  try {
    for (const track of readLocalLikes()) {
      addTrack(track);
    }
  } catch {}

  try {
    for (const track of useSavedTracksStore.getState().tracks) {
      addTrack(track);
    }
  } catch {}

  // 2. Tracks from user playlists
  try {
    const playlists = localLibrary.listPlaylists();
    for (const pl of playlists) {
      const data = localLibrary.getPlaylist(pl.id);
      for (const item of data?.items || []) {
        if (item.track) {
          addTrack(toClientTrack(item.track));
        }
      }
    }
  } catch {}

  // 3. Cached / listened tracks in refrainDb (fills out taste if user hasn't liked much yet)
  if (cleanOriginals.length < 12) {
    try {
      const audioEntries = await refrainDb.listAudioEntries();
      for (const entry of audioEntries.slice(0, 24)) {
        if (!isCatalogTrackId(entry.trackId) || seenIds.has(entry.trackId)) {
          continue;
        }
        const record = await refrainDb.getTrack(entry.trackId);
        if (!record?.id || !record.title) continue;
        addTrack({
          id: record.id,
          title: record.title,
          artists: record.artistList?.length
            ? record.artistList.map((a) => a.name).join(", ")
            : record.artists,
          artistId: record.artistList?.[0]?.id,
          artistList: record.artistList,
          coverUrl: record.coverUrl || "",
          durationMs: record.durationMs,
          playCount: 0,
        });
      }
    } catch {}
  }

  return [...cleanOriginals, ...variantFallbacks];
}

export async function getUserFavoriteArtistRefs(): Promise<
  FavoriteArtistRef[]
> {
  const byKey = new Map<string, FavoriteArtistRef>();

  const bump = (name: string, weight: number, id?: string) => {
    const clean = name.trim();
    if (!isValidArtistName(clean)) return;
    const key = clean.toLowerCase();
    const existing = byKey.get(key);
    const validId = isVerifiedArtistId(id) ? id : undefined;
    if (existing) {
      existing.weight += weight;
      if (!existing.id && validId) existing.id = validId;
    } else {
      byKey.set(key, { id: validId, name: clean, weight });
    }
  };

  // 1. Explicitly saved artists (weight 10)
  try {
    const saved = localLibrary.listSavedCollections("artists");
    for (const entry of (saved.items || []) as any[]) {
      const name = entry.name || entry.title || entry.artist?.name;
      if (typeof name === "string") {
        bump(name, 10, entry.id);
      }
    }
  } catch {}

  // 2. Saved albums (weight 6)
  try {
    const savedAlbums = localLibrary.listSavedCollections("albums");
    for (const entry of (savedAlbums.items || []) as any[]) {
      if (Array.isArray(entry.artists)) {
        for (const a of entry.artists) {
          if (a?.name) bump(a.name, 6, a.id);
        }
      } else if (typeof entry.artist === "string") {
        for (const name of splitArtistNames(entry.artist)) {
          bump(name, 6);
        }
      }
    }
  } catch {}

  // 3. Liked tracks (weight 4)
  try {
    const likedSources = [
      ...readLocalLikes(),
      ...useSavedTracksStore.getState().tracks,
    ];
    const seenLikeIds = new Set<string>();
    for (const track of likedSources) {
      if (!track?.id || seenLikeIds.has(track.id)) continue;
      seenLikeIds.add(track.id);
      for (const art of extractTrackArtists(track)) {
        bump(art.name, 4, art.id);
      }
    }
  } catch {}

  // 4. Playlist tracks (weight 3)
  try {
    const playlists = localLibrary.listPlaylists();
    for (const pl of playlists) {
      const data = localLibrary.getPlaylist(pl.id);
      for (const it of data?.items || []) {
        if (!it.track) continue;
        const client = toClientTrack(it.track);
        for (const art of extractTrackArtists(client)) {
          bump(art.name, 3, art.id);
        }
      }
    }
  } catch {}

  // 5. Cached / played tracks in refrainDb (weight 1.5)
  try {
    const audioEntries = await refrainDb.listAudioEntries();
    for (const entry of audioEntries.slice(0, 30)) {
      const record = await refrainDb.getTrack(entry.trackId);
      if (!record) continue;
      if (record.artistList?.length) {
        for (const a of record.artistList) {
          bump(a.name, 1.5, a.id);
        }
      } else if (record.artists) {
        for (const name of splitArtistNames(record.artists)) {
          bump(name, 1.5);
        }
      }
    }
  } catch {}

  return Array.from(byKey.values()).sort((a, b) => b.weight - a.weight);
}

export async function getUserFavoriteArtists(): Promise<string[]> {
  const refs = await getUserFavoriteArtistRefs();
  return refs.map((r) => r.name);
}

const TASTE_GRAPH_TTL_MS = 45_000;
let cachedTasteGraph: {
  at: number;
  signature: string;
  promise: Promise<TasteGraphResult>;
} | null = null;

function dailyHashOffset(length: number): number {
  if (length <= 1) return 0;
  const day = new Date().toISOString().slice(0, 10);
  let hash = 2166136261;
  for (let i = 0; i < day.length; i++) {
    hash ^= day.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % length;
}

export async function discoverUserTasteGraph(): Promise<TasteGraphResult> {
  const seeds = await getUserSeedTracks();
  if (seeds.length === 0) {
    return { radioTracks: [], relatedArtists: [], discoveredAlbums: [] };
  }

  // Pick up to 4 diverse primary-artist seeds with deterministic daily rotation
  const distinctSeeds: Track[] = [];
  const usedPrimaryArtists = new Set<string>();
  const offset = dailyHashOffset(Math.min(seeds.length, 16));

  for (let i = 0; i < seeds.length; i++) {
    const candidate = seeds[(i + offset) % seeds.length]!;
    const primary = extractTrackArtists(candidate)[0]?.name.toLowerCase() || "";
    if (primary && usedPrimaryArtists.has(primary)) continue;
    if (primary) usedPrimaryArtists.add(primary);
    distinctSeeds.push(candidate);
    if (distinctSeeds.length >= 4) break;
  }

  const signature = distinctSeeds.map((s) => s.id).join(",");
  const now = Date.now();
  if (
    cachedTasteGraph &&
    cachedTasteGraph.signature === signature &&
    now - cachedTasteGraph.at < TASTE_GRAPH_TTL_MS
  ) {
    return cachedTasteGraph.promise;
  }

  const promise = (async (): Promise<TasteGraphResult> => {
    const [favoriteRefs, radioResults] = await Promise.all([
      getUserFavoriteArtistRefs(),
      Promise.allSettled(
        distinctSeeds.map((seed) => api.getRadio(seed.id, { k: 22 })),
      ),
    ]);

    const favWeights = new Map<string, number>();
    for (const ref of favoriteRefs) {
      favWeights.set(ref.name.toLowerCase(), ref.weight);
    }

    const seedIds = new Set(seeds.map((s) => s.id));
    const seedArtistKeys = new Set<string>();
    for (const seed of distinctSeeds) {
      for (const a of extractTrackArtists(seed)) {
        seedArtistKeys.add(a.name.toLowerCase());
      }
    }

    // Track cross-radio consensus per artist
    const artistSpread = new Map<string, number>();
    const rawQueues: Track[][] = radioResults.map((res) =>
      res.status === "fulfilled" && Array.isArray(res.value?.items)
        ? res.value.items.map(toClientTrack)
        : [],
    );

    for (const queue of rawQueues) {
      const seenInQueue = new Set<string>();
      for (let idx = 0; idx < Math.min(18, queue.length); idx++) {
        for (const a of extractTrackArtists(queue[idx]!)) {
          seenInQueue.add(a.name.toLowerCase());
        }
      }
      for (const key of seenInQueue) {
        artistSpread.set(key, (artistSpread.get(key) ?? 0) + 1);
      }
    }

    const scoredTracks = new Map<string, { track: Track; score: number }>();
    const artistMap = new Map<
      string,
      { id?: string; name: string; score: number }
    >();
    const albumMap = new Map<string, DiscoveredAlbumCandidate>();

    for (const queue of rawQueues) {
      queue.forEach((track, idx) => {
        if (!track.id || !track.title || !track.coverUrl) return;
        if (
          HOME_SPAM_RE.test(track.title) ||
          isDerivativeVariant(track.title) ||
          isAiOrSlopTrack(track)
        ) {
          return;
        }
        if (
          track.durationMs > 0 &&
          (track.durationMs < 50_000 || track.durationMs > 480_000)
        ) {
          return;
        }

        const artists = extractTrackArtists(track);
        if (artists.length === 0) return;

        const isVideo = track.audioVariant === "music-video";
        const hasAlbum = Boolean(track.album?.id);
        const verifiedArtist = artists.some((a) => Boolean(a.id));
        const maxFavWeight = artists.reduce(
          (best, a) =>
            Math.max(best, favWeights.get(a.name.toLowerCase()) ?? 0),
          0,
        );
        const maxSpread = artists.reduce(
          (best, a) =>
            Math.max(best, artistSpread.get(a.name.toLowerCase()) ?? 0),
          0,
        );
        const matchesSeedArtist = artists.some((a) =>
          seedArtistKeys.has(a.name.toLowerCase()),
        );

        let score = Math.max(-20, 34 - idx * 2.2);
        if (hasAlbum) score += 16;
        if (verifiedArtist) score += 10;
        if (maxFavWeight > 0) score += Math.min(28, maxFavWeight * 3);
        if (matchesSeedArtist) score += 14;
        if (maxSpread >= 2) score += Math.min(26, (maxSpread - 1) * 15);
        if (!seedIds.has(track.id)) score += 12; // prefer fresh discoveries
        if (isVideo) score -= 35;
        if (!hasAlbum && maxFavWeight === 0 && !verifiedArtist) score -= 24;

        // Drop obvious tail junk
        if (score < 8) return;

        const existingTrack = scoredTracks.get(track.id);
        if (!existingTrack || score > existingTrack.score) {
          scoredTracks.set(track.id, { track, score });
        }

        // Collect related scene artists (prioritize verified IDs outside seed artists)
        for (const art of artists) {
          const key = art.name.toLowerCase();
          const artScore =
            score + (art.id ? 12 : 0) - (favWeights.has(key) ? 6 : 0);
          const prevArt = artistMap.get(key);
          if (prevArt) {
            prevArt.score = Math.max(prevArt.score, artScore);
            if (!prevArt.id && art.id) prevArt.id = art.id;
          } else {
            artistMap.set(key, { id: art.id, name: art.name, score: artScore });
          }
        }

        // Collect verified albums surfaced in top radio picks
        if (
          track.album?.id &&
          track.album.title &&
          !HOME_SPAM_RE.test(track.album.title) &&
          !isDerivativeVariant(track.album.title) &&
          idx < 14
        ) {
          const albScore = score + (maxFavWeight > 0 ? 12 : 0);
          const prevAlb = albumMap.get(track.album.id);
          if (!prevAlb || albScore > prevAlb.score) {
            albumMap.set(track.album.id, {
              id: track.album.id,
              title: track.album.title,
              artist: artists.map((a) => a.name).join(", "),
              artistList: artists.map((a) => ({
                id: a.id || "unknown",
                name: a.name,
              })),
              coverUrl: track.coverUrl,
              score: albScore,
            });
          }
        }
      });
    }

    // Verify candidate non-library artists against AI-slop farm heuristics
    const trustedKeys = new Set(favoriteRefs.map((r) => r.name.toLowerCase()));
    const verifyIds = Array.from(artistMap.values())
      .sort((a, b) => b.score - a.score)
      .map((a) => a.id)
      .filter((id): id is string => Boolean(id))
      .slice(0, 18);
    const flaggedArtistIds = await findSuspectAiArtistIds(
      verifyIds,
      (id) => api.getArtist(id),
      trustedKeys,
    ).catch(() => new Set<string>());

    const isFlaggedArtistId = (id?: string) =>
      Boolean(id && flaggedArtistIds.has(id.trim()));

    return {
      radioTracks: Array.from(scoredTracks.values())
        .filter(
          ({ track }) =>
            !isFlaggedArtistId(track.artistId) &&
            !track.artistList?.some((a) => isFlaggedArtistId(a.id)),
        )
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.track),
      relatedArtists: Array.from(artistMap.values())
        .filter((a) => !isFlaggedArtistId(a.id))
        .sort((a, b) => b.score - a.score),
      discoveredAlbums: Array.from(albumMap.values())
        .filter((alb) => !alb.artistList?.some((a) => isFlaggedArtistId(a.id)))
        .sort((a, b) => b.score - a.score),
    };
  })();

  cachedTasteGraph = { at: now, signature, promise };
  return promise;
}
