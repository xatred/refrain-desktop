import { api, toClientTrack } from "@/shared/api";
import { isDerivativeVariant } from "@/shared/api/dailyMixBuilder";
import {
  isAiOrSlopMetadata,
  isSuspectAiArtist,
} from "@/shared/media/aiMusicFilter";
import type { Track, TrackArtist } from "@/shared/types";
import { freshFor, useCachedResource } from "@/shared/cache/useCachedResource";
import { searchRaw } from "@/shared/youtube/innertube/innertubeSearch";
import {
  discoverUserTasteGraph,
  getUserFavoriteArtistRefs,
} from "../lib/homePersonalization";

export type PopularTrackItem = Track;

export interface PopularAlbumItem {
  id: string;
  title: string;
  artist: string;
  artistList?: TrackArtist[];
  coverUrl: string;
  totalTracks: number;
  albumType: string;
  explicit?: boolean;
}

export interface PopularPlaylistItem {
  id: string;
  title: string;
  owner: string;
  coverUrl: string;
  totalTracks: number;
}

export type PopularItem =
  | { type: "track"; item: PopularTrackItem; playCount: number }
  | { type: "album"; item: PopularAlbumItem; playCount: number }
  | { type: "playlist"; item: PopularPlaylistItem; playCount: number };

export const popularTracksKeys = {
  all: ["popular"] as const,
  onlyTracks: ["popularTracks"] as const,
};

export const popularTracksAllTimeKeys = {
  allTime: ["popularTracksAllTime"] as const,
};

const EMPTY_ITEMS: PopularItem[] = [];
const POPULAR_POLICY = { isFresh: freshFor(15 * 60_000) };

// Filters out Indian/Bollywood film soundtracks
const HINDI_OR_JUNK_RE =
  /[\u0900-\u097F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]|(\(from\s+["'].*["']\))/i;

// Filters out FNF, gaming animations, and cartoon fan-songs
const GAMING_OR_MEME_RE =
  /(fnf|friday night funkin|blueballed|gameplays?|gaming|every turn|animation|animatic|zamination|roblox|minecraft|fnaf|five nights|garten of banban|skibidi|toilet|glitch prod|digital circus|hazbin|helluva|smg4|undertale|deltarune|parody|meme)/i;

// Filters out compilations, multi-hour mixes, top hits playlists, and album streams
const COMPILATION_OR_MIX_RE =
  /(top\s+hits|best\s+(?:english\s+)?songs|greatest\s+hits|hits\s+202\d|music\s+mix|playlist\s+mix|mega\s*mix|mashup|compilation|non\s*stop|full\s+album|album\s+mix|songs\s+of\s+the|collection|anthology|best\s+of|top\s+\d+|jukebox|medley|dj\s+set|live\s+mix|podcast|audiobook|various\s+artists)/i;

// Filters out AI generated music, parody, troll videos, and meme uploads
const AI_OR_TROLL_RE =
  /(single use music|heavenly vocals|bigdawgf00k|r\.\s*kelly 2026|prisoner|prayer|ai music|suno|udio|generated|parody|meme|troll|jail|prison)/i;

// Filters out African regional music spam / afrobeats uploads
const AFRICAN_SPAM_RE =
  /(afrobeats?|amapiano|naija|nigeria|nigerian|ghana|ghanaian|swahili|bongo\s+flava|african\s+hits|african\s+music|african\s+pop|afro\s+pop|afro\s+mix|afro\s+fusion|east\s+africa|west\s+africa|congo)/i;

const JUNK_TITLE_RE =
  /(karaoke|instrumental|tribute|cover\s+version|ringtone|slowed|reverb|bass boost|nightcore|speed up|sped up)/i;

// Maximum length for a single track: 7 minutes (420 seconds)
const MAX_TRACK_DURATION_MS = 7 * 60 * 1000;
// Minimum length for a track: 45 seconds
const MIN_TRACK_DURATION_MS = 45 * 1000;

function extractAllArtistTokens(track: Track): string[] {
  const set = new Set<string>();
  if (Array.isArray(track.artistList)) {
    for (const a of track.artistList) {
      if (a?.name) {
        const clean = a.name.toLowerCase().trim();
        if (clean) set.add(clean);
      }
    }
  }
  const artStr =
    typeof track.artists === "string"
      ? track.artists
      : Array.isArray(track.artists)
        ? (track.artists as any[])
            .map((a) => (typeof a === "string" ? a : a?.name || ""))
            .filter(Boolean)
            .join(", ")
        : "";
  if (artStr) {
    const parts = artStr
      .split(/[,&/]|(?:feat\.?|ft\.?)\s+/i)
      .map((s) => s.toLowerCase().trim())
      .filter((s) => s.length > 0);
    for (const p of parts) set.add(p);
  }
  return Array.from(set);
}

function isValidSingleTrack(
  title: string,
  artistStr: string,
  durationMs?: number,
): boolean {
  if (isAiOrSlopMetadata(title, artistStr)) return false;
  if (AI_OR_TROLL_RE.test(title) || AI_OR_TROLL_RE.test(artistStr))
    return false;
  if (AFRICAN_SPAM_RE.test(title) || AFRICAN_SPAM_RE.test(artistStr))
    return false;
  if (HINDI_OR_JUNK_RE.test(title) || HINDI_OR_JUNK_RE.test(artistStr))
    return false;
  if (GAMING_OR_MEME_RE.test(title) || GAMING_OR_MEME_RE.test(artistStr))
    return false;
  if (
    COMPILATION_OR_MIX_RE.test(title) ||
    COMPILATION_OR_MIX_RE.test(artistStr)
  )
    return false;
  if (JUNK_TITLE_RE.test(title)) return false;

  // Strict duration filter: must be an individual song, never a 20+ minute compilation
  if (durationMs && durationMs > 0) {
    if (
      durationMs > MAX_TRACK_DURATION_MS ||
      durationMs < MIN_TRACK_DURATION_MS
    ) {
      return false;
    }
  }

  return true;
}

const TOP_CONTEMPORARY_ARTISTS = [
  "Sabrina Carpenter",
  "Billie Eilish",
  "The Weeknd",
  "Lady Gaga",
  "Bruno Mars",
  "Charli xcx",
  "Chappell Roan",
  "Post Malone",
  "Kendrick Lamar",
  "Taylor Swift",
  "Teddy Swims",
  "Dua Lipa",
  "Olivia Rodrigo",
  "Hozier",
  "SZA",
  "Coldplay",
  "Gracie Abrams",
  "Benson Boone",
];

export function usePopularTracks(range: "7d" | "all", limit: number) {
  const { data, isLoading } = useCachedResource(
    `home:new-releases:v6:${range}:${limit}`,
    async () => {
      const items: PopularItem[] = [];
      const seenIds = new Set<string>();
      const seenArtists = new Set<string>();

      const tryAddTrack = (
        clientTrack: Track,
        expectedArtistName?: string,
        playCountOverride?: number,
      ): boolean => {
        if (!clientTrack.id || !clientTrack.coverUrl) return false;
        if (seenIds.has(clientTrack.id)) return false;
        if (clientTrack.audioVariant === "music-video") return false;
        if (isDerivativeVariant(clientTrack.title)) return false;
        if (
          !isValidSingleTrack(
            clientTrack.title,
            clientTrack.artists || "",
            clientTrack.durationMs,
          )
        ) {
          return false;
        }

        const artists = extractAllArtistTokens(clientTrack);
        if (artists.length === 0) return false;

        if (expectedArtistName) {
          const expectedLower = expectedArtistName.toLowerCase().trim();
          const matchesArtist = artists.some(
            (a) =>
              a === expectedLower ||
              a.includes(expectedLower) ||
              expectedLower.includes(a),
          );
          if (!matchesArtist) return false;
        }

        if (artists.some((a) => seenArtists.has(a))) return false;

        seenIds.add(clientTrack.id);
        for (const a of artists) seenArtists.add(a);

        items.push({
          type: "track",
          item: clientTrack,
          playCount: playCountOverride ?? 10000 - items.length * 100,
        });
        return true;
      };

      const fetchSingleForArtist = async (
        artistName: string,
        artistId?: string,
        trustedKeys?: Set<string>,
      ) => {
        if (items.length >= limit) return;
        if (seenArtists.has(artistName.toLowerCase().trim())) return;

        if (artistId) {
          try {
            const details = await api.getArtist(artistId);
            if (isSuspectAiArtist(details, trustedKeys)) return;
            for (const rawTrack of details.tracks || []) {
              const client = toClientTrack(rawTrack);
              if (tryAddTrack(client, artistName)) return;
            }
          } catch {}
        }

        try {
          const rawResults = await searchRaw(`${artistName} single`, "track");
          for (const raw of rawResults) {
            if (raw.type !== "track" || !raw.id || !raw.title) continue;
            const client = toClientTrack(raw);
            if (tryAddTrack(client, artistName)) return;
          }
        } catch {}
      };

      // 1. Personalized artists: favorite library artists + related scene artists
      const [favoriteRefs, tasteGraph] = await Promise.all([
        getUserFavoriteArtistRefs().catch(() => []),
        discoverUserTasteGraph().catch(() => ({
          radioTracks: [],
          relatedArtists: [],
          discoveredAlbums: [],
        })),
      ]);

      const targetArtists: Array<{ name: string; id?: string }> = [];
      const seenTargetKeys = new Set<string>();
      const pushTarget = (name: string, id?: string) => {
        const key = name.trim().toLowerCase();
        if (!key || seenTargetKeys.has(key)) return;
        seenTargetKeys.add(key);
        targetArtists.push({ name: name.trim(), id });
      };

      for (const fav of favoriteRefs.slice(0, 8)) {
        pushTarget(fav.name, fav.id);
      }
      for (const rel of tasteGraph.relatedArtists.slice(0, 14)) {
        if (targetArtists.length >= 22) break;
        pushTarget(rel.name, rel.id);
      }

      const trustedKeys = new Set(
        favoriteRefs.map((r) => r.name.toLowerCase()),
      );
      for (let i = 0; i < targetArtists.length; i += 5) {
        if (items.length >= limit) break;
        await Promise.allSettled(
          targetArtists
            .slice(i, i + 5)
            .map((art) => fetchSingleForArtist(art.name, art.id, trustedKeys)),
        );
      }

      // 2. Cold-start fallback when user library is small/empty
      if (items.length < limit) {
        const fallback = TOP_CONTEMPORARY_ARTISTS.filter(
          (name) => !seenTargetKeys.has(name.toLowerCase()),
        );
        for (let i = 0; i < fallback.length; i += 5) {
          if (items.length >= limit) break;
          await Promise.allSettled(
            fallback
              .slice(i, i + 5)
              .map((artistName) => fetchSingleForArtist(artistName)),
          );
        }
      }

      // 3. Server API fallback if available
      if (items.length < limit) {
        const windows: Array<"all" | "30d" | "7d" | "24h" | "12h"> =
          range === "all"
            ? ["all", "30d", "7d", "24h", "12h"]
            : ["7d", "24h", "12h", "30d", "all"];

        for (const win of windows) {
          if (items.length >= limit) break;
          try {
            const res = await api.getPopularTracks(win, limit);
            if (res?.items && res.items.length > 0) {
              for (const entry of res.items) {
                if (items.length >= limit) break;
                tryAddTrack(
                  toClientTrack(entry.track),
                  undefined,
                  entry.playCount,
                );
              }
            }
          } catch {}
        }
      }

      return items;
    },
    POPULAR_POLICY,
  );
  return { data: data ?? EMPTY_ITEMS, isLoading };
}

export function useNewReleases(limit = 20) {
  return usePopularTracks("7d", limit);
}

export function usePopularTracksOnly(limit = 20) {
  return usePopularTracks("7d", limit);
}

export function usePopularTracksAllTime(limit = 20) {
  return usePopularTracks("all", limit);
}
