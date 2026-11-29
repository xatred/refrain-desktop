import { api } from "@/shared/api";
import {
  isAiOrSlopMetadata,
  isSuspectAiArtist,
} from "@/shared/media/aiMusicFilter";
import type { PopularItem } from "./usePopularTracks";
import { freshFor, useCachedResource } from "@/shared/cache/useCachedResource";
import { searchRaw } from "@/shared/youtube/innertube/innertubeSearch";
import {
  discoverUserTasteGraph,
  getUserFavoriteArtistRefs,
} from "../lib/homePersonalization";

const EMPTY_ITEMS: PopularItem[] = [];
const EXPLORE_POLICY = { isFresh: freshFor(15 * 60_000) };

function useCachedItems(key: string, load: () => Promise<PopularItem[]>) {
  const { data, isLoading } = useCachedResource(
    `home:${key}`,
    load,
    EXPLORE_POLICY,
  );
  return { items: data ?? EMPTY_ITEMS, isLoading };
}

const TOP_ALBUMS_LIMIT = 20;

// Strict filter to eliminate AI-generated music, parody, troll videos, and meme uploads
export const AI_OR_TROLL_RE =
  /(single use music|heavenly vocals|bigdawgf00k|r\.\s*kelly 2026|prisoner|prayer|ai music|suno|udio|generated|parody|meme|troll|jail|prison)/i;

// Filters out compilations, multi-artist playlists, "best of", "greatest hits", and album collections
export const COMPILATION_OR_MIX_RE =
  /(greatest\s+hits|the\s+best\s+of|best\s+of|top\s+hits|compilation|collection|anthology|various\s+artists|mega\s*mix|mashup|non\s*stop|remix\s+202\d|подборка|лучшие\s+песни|хиты|сборник|дискография|jukebox|medley|top\s+\d+|songs\s+of\s+the|hits\s+202\d|all\s+hits|full\s+album)/i;

// Filters out African regional music spam / afrobeats uploads
export const AFRICAN_SPAM_RE =
  /(afrobeats?|amapiano|naija|nigeria|nigerian|ghana|ghanaian|swahili|bongo\s+flava|african\s+hits|african\s+music|african\s+pop|afro\s+pop|afro\s+mix|afro\s+fusion|east\s+africa|west\s+africa|congo)/i;

// Hindi / Bollywood / non-Latin junk scripts
export const HINDI_OR_JUNK_RE =
  /[\u0900-\u097F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]|(\(from\s+["'].*["']\))/i;

// FNF, gaming animations, cartoon fan-music
export const GAMING_OR_MEME_RE =
  /(fnf|friday night funkin|blueballed|gameplays?|gaming|every turn|animation|animatic|zamination|roblox|minecraft|fnaf|five nights|garten of banban|skibidi|toilet|glitch prod|digital circus|hazbin|helluva|smg4|undertale|deltarune)/i;

// Title junk like karaoke, instrumental, slowed, reverb, etc.
export const JUNK_TITLE_RE =
  /(karaoke|instrumental|tribute|cover\s+version|ringtone|slowed|reverb|bass boost|nightcore|speed up|sped up)/i;

const JUNK_PLAYLIST_RE =
  /(indie india|2026|2027|лучшая музыка|mp3|download|chillax|slowed|reverb|tik\s*tok|bass boosted|remix 202|nonstop)/i;

export function isValidAlbum(title: string, artistStr: string): boolean {
  if (!title || !artistStr) return false;
  if (isAiOrSlopMetadata(title, artistStr)) return false;
  if (AI_OR_TROLL_RE.test(title) || AI_OR_TROLL_RE.test(artistStr))
    return false;
  if (
    COMPILATION_OR_MIX_RE.test(title) ||
    COMPILATION_OR_MIX_RE.test(artistStr)
  )
    return false;
  if (AFRICAN_SPAM_RE.test(title) || AFRICAN_SPAM_RE.test(artistStr))
    return false;
  if (HINDI_OR_JUNK_RE.test(title) || HINDI_OR_JUNK_RE.test(artistStr))
    return false;
  if (GAMING_OR_MEME_RE.test(title) || GAMING_OR_MEME_RE.test(artistStr))
    return false;
  if (JUNK_TITLE_RE.test(title)) return false;
  return true;
}

const POPULAR_ALBUM_ARTISTS = [
  "The Weeknd",
  "Billie Eilish",
  "Kendrick Lamar",
  "Sabrina Carpenter",
  "Tyler, The Creator",
  "Travis Scott",
  "Lady Gaga",
  "Bruno Mars",
  "Charli xcx",
  "Chappell Roan",
  "Post Malone",
  "Taylor Swift",
  "Dua Lipa",
  "Olivia Rodrigo",
  "Hozier",
  "Lana Del Rey",
  "Frank Ocean",
  "Arctic Monkeys",
  "Coldplay",
  "SZA",
];

async function loadPopularAlbums(): Promise<PopularItem[]> {
  const items: PopularItem[] = [];
  const seenNorm = new Set<string>();
  const seenAlbumIds = new Set<string>();
  const artistAlbumCount = new Map<string, number>();

  const normalizeMainArtist = (artistDisplay: string) =>
    artistDisplay
      .split(/[,&/]|(?:feat\.?|ft\.?)\s+/i)[0]
      .trim()
      .toLowerCase();

  // Helper to safely add an album with per-artist cap
  const tryAddAlbum = (
    id: string,
    title: string,
    artistDisplay: string,
    coverUrl: string,
    artistList?: { id?: string; name: string }[],
    maxPerArtist = 1,
  ): boolean => {
    if (!id || !title || !artistDisplay || !coverUrl) return false;
    if (seenAlbumIds.has(id)) return false;
    if (!isValidAlbum(title, artistDisplay)) return false;

    const norm = `${title.toLowerCase().trim()}::${normalizeMainArtist(artistDisplay)}`;
    if (seenNorm.has(norm)) return false;

    const mainArtist = normalizeMainArtist(artistDisplay);
    if ((artistAlbumCount.get(mainArtist) ?? 0) >= maxPerArtist) return false;

    seenAlbumIds.add(id);
    seenNorm.add(norm);
    artistAlbumCount.set(
      mainArtist,
      (artistAlbumCount.get(mainArtist) ?? 0) + 1,
    );

    items.push({
      type: "album",
      item: {
        id,
        title,
        artist: artistDisplay,
        ...(artistList?.length ? { artistList } : {}),
        coverUrl,
        totalTracks: 0,
        albumType: "album",
      },
      playCount: 10000 - items.length * 100,
    });

    return true;
  };

  const fetchAlbumsForArtist = async (
    artistName: string,
    artistId?: string,
    maxAlbums = 1,
    trustedKeys?: Set<string>,
  ) => {
    const cleanArtist = artistName.trim();
    const cleanArtistLower = cleanArtist.toLowerCase();

    if (artistId) {
      try {
        const details = await api.getArtist(artistId);
        if (isSuspectAiArtist(details, trustedKeys)) return;
        let added = 0;
        for (const alb of details.albums || []) {
          const coverUrl = alb.cover?.url || "";
          if (
            tryAddAlbum(
              alb.id,
              alb.title,
              details.name || cleanArtist,
              coverUrl,
              [{ id: details.id, name: details.name || cleanArtist }],
              maxAlbums,
            )
          ) {
            added++;
            if (added >= maxAlbums || items.length >= TOP_ALBUMS_LIMIT) break;
          }
        }
        if (added > 0) return;
      } catch {}
    }

    try {
      const rawAlbums = await searchRaw(`${cleanArtist} album`, "album");
      let added = 0;
      for (const item of rawAlbums) {
        if (item.type !== "album" || !item.id || !item.title) continue;
        const itemArtists = (item.artists || []).map((a) => a.name.trim());
        const isMatchingArtist = itemArtists.some((name) => {
          const nLower = name.toLowerCase();
          return (
            nLower === cleanArtistLower ||
            nLower.includes(cleanArtistLower) ||
            cleanArtistLower.includes(nLower)
          );
        });
        if (!isMatchingArtist) continue;

        const artistDisplay = itemArtists.join(", ") || cleanArtist;
        const coverUrl =
          item.cover?.url || (typeof item.cover === "string" ? item.cover : "");

        if (
          tryAddAlbum(
            item.id,
            item.title,
            artistDisplay,
            coverUrl,
            item.artists,
            maxAlbums,
          )
        ) {
          added++;
          if (added >= maxAlbums || items.length >= TOP_ALBUMS_LIMIT) break;
        }
      }
    } catch {}
  };

  const [favoriteRefs, tasteGraph] = await Promise.all([
    getUserFavoriteArtistRefs().catch(() => []),
    discoverUserTasteGraph().catch(() => ({
      radioTracks: [],
      relatedArtists: [],
      discoveredAlbums: [],
    })),
  ]);

  const favNames = new Set(favoriteRefs.map((r) => r.name.toLowerCase()));

  // 1. Studio albums from user's favorite artists (parallel batches)
  const favSlice = favoriteRefs.slice(0, 12);
  const maxPerFav = favSlice.length <= 5 ? 2 : 1;
  for (let i = 0; i < favSlice.length; i += 4) {
    if (items.length >= TOP_ALBUMS_LIMIT) break;
    await Promise.allSettled(
      favSlice
        .slice(i, i + 4)
        .map((ref) =>
          fetchAlbumsForArtist(ref.name, ref.id, maxPerFav, favNames),
        ),
    );
  }

  // 2. Albums by similar scene artists discovered via user's taste graph
  const relatedSlice = tasteGraph.relatedArtists
    .filter((r) => !favNames.has(r.name.toLowerCase()))
    .slice(0, 12);

  for (let i = 0; i < relatedSlice.length; i += 4) {
    if (items.length >= TOP_ALBUMS_LIMIT) break;
    await Promise.allSettled(
      relatedSlice
        .slice(i, i + 4)
        .map((rel) => fetchAlbumsForArtist(rel.name, rel.id, 1, favNames)),
    );
  }

  // 2b. Verified albums directly surfaced in top personalized radio hits
  for (const alb of tasteGraph.discoveredAlbums) {
    if (items.length >= TOP_ALBUMS_LIMIT) break;
    tryAddAlbum(alb.id, alb.title, alb.artist, alb.coverUrl, alb.artistList, 1);
  }

  // 3. Cold-start fallback when user library is small/empty
  if (items.length < TOP_ALBUMS_LIMIT) {
    for (let i = 0; i < POPULAR_ALBUM_ARTISTS.length; i += 4) {
      if (items.length >= TOP_ALBUMS_LIMIT) break;
      const batch = POPULAR_ALBUM_ARTISTS.slice(i, i + 4).filter(
        (name) => !artistAlbumCount.has(name.toLowerCase()),
      );
      await Promise.allSettled(
        batch.map((artistName) =>
          fetchAlbumsForArtist(artistName, undefined, 1),
        ),
      );
    }
  }

  // 4. Fallback: server API if configured
  if (items.length < TOP_ALBUMS_LIMIT) {
    try {
      const response = await api.getPopularAlbums("7d", TOP_ALBUMS_LIMIT * 2);
      for (const album of response?.items || []) {
        if (items.length >= TOP_ALBUMS_LIMIT) break;
        tryAddAlbum(
          album.id,
          album.title,
          album.artist,
          album.coverUrl ?? "",
          album.artists,
          1,
        );
      }
    } catch {}
  }

  return items;
}

async function loadMostSaved(): Promise<PopularItem[]> {
  // 1. YouTube Music top curated playlists
  try {
    const queries = ["Today's Top Hits Playlist", "Top Hits 2025 Playlist"];
    const seen = new Set<string>();
    const items: PopularItem[] = [];

    for (const q of queries) {
      if (items.length >= 20) break;
      try {
        const rawPlaylists = await searchRaw(q, "playlist");
        for (const pl of rawPlaylists) {
          if (pl.type !== "playlist" || !pl.id || !pl.title) continue;
          const normTitle = pl.title.toLowerCase().trim();
          const normAuthor = (pl.author ?? "").toLowerCase().trim();
          if (
            JUNK_PLAYLIST_RE.test(normTitle) ||
            JUNK_PLAYLIST_RE.test(normAuthor)
          )
            continue;
          if (seen.has(normTitle)) continue;
          seen.add(normTitle);

          items.push({
            type: "playlist",
            item: {
              id: pl.id,
              title: pl.title,
              owner: pl.author ?? "refrain",
              coverUrl:
                typeof pl.cover === "string" ? pl.cover : (pl.cover?.url ?? ""),
              totalTracks: 0,
            },
            playCount: 10000 - items.length * 100,
          });

          if (items.length >= 20) break;
        }
      } catch {}
    }

    if (items.length > 0) return items;
  } catch {}

  // 2. Fallback to API if available
  try {
    const response = await api.getMostSaved("all", 20);
    const seen = new Set<string>();
    const filteredEntries = (response?.items ?? []).filter((entry) => {
      const normTitle = entry.title.toLowerCase().trim();
      const normSub = (entry.subtitle ?? "").toLowerCase().trim();
      if (JUNK_PLAYLIST_RE.test(normTitle) || JUNK_PLAYLIST_RE.test(normSub))
        return false;
      if (seen.has(normTitle)) return false;
      seen.add(normTitle);
      return true;
    });

    if (filteredEntries.length > 0) {
      return filteredEntries.map((entry): PopularItem =>
        entry.type === "album"
          ? {
              type: "album",
              item: {
                id: entry.id,
                title: entry.title,
                artist: entry.subtitle,
                ...(entry.artists?.length ? { artistList: entry.artists } : {}),
                coverUrl: entry.coverUrl ?? "",
                totalTracks: 0,
                albumType: "album",
              },
              playCount: entry.saves,
            }
          : {
              type: "playlist",
              item: {
                id: entry.id,
                title: entry.title,
                owner: entry.subtitle,
                coverUrl: entry.coverUrl ?? "",
                totalTracks: 0,
              },
              playCount: entry.saves,
            },
      );
    }
  } catch {}

  return [];
}

export function usePopularAlbums() {
  return useCachedItems("popular-albums:v6", loadPopularAlbums);
}

export function useMostSaved() {
  return useCachedItems("most-saved:v4", loadMostSaved);
}
