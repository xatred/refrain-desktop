import { useMemo } from "react";
import { api, toClientTrack } from "@/shared/api";
import { isDerivativeVariant } from "@/shared/api/dailyMixBuilder";
import { isAiOrSlopTrack } from "@/shared/media/aiMusicFilter";
import type { Track } from "@/shared/types";
import { freshFor, useCachedResource } from "@/shared/cache/useCachedResource";
import { searchRaw } from "@/shared/youtube/innertube/innertubeSearch";
import {
  discoverUserTasteGraph,
  getUserFavoriteArtistRefs,
} from "../lib/homePersonalization";

const LISTENING_NOW_LIMIT = 15;
const LISTENING_NOW_POLICY = {
  isFresh: freshFor(10 * 60_000),
  maxAgeMs: 24 * 60 * 60_000,
};

const sessionRank = new Map<string, number>();

function rankOf(id: string): number {
  let rank = sessionRank.get(id);
  if (rank === undefined) {
    rank = Math.random();
    sessionRank.set(id, rank);
  }
  return rank;
}

// Filters out FNF, gaming animations, and cartoon fan-songs (specifically targeted when history is clean)
export const FNF_AND_MEME_RE =
  /(fnf|friday night funkin|blueballed|gameplays?|gaming|every turn|animation|animatic|zamination|roblox|minecraft|fnaf|five nights|garten of banban|skibidi|toilet|glitch prod|digital circus|hazbin|helluva|smg4|undertale|deltarune|parody|meme)/i;

// Filters out AI generated music, parody, troll videos, and meme uploads
export const AI_OR_TROLL_RE =
  /(single use music|heavenly vocals|bigdawgf00k|r\.\s*kelly 2026|prisoner|prayer|ai music|suno|udio|generated|parody|meme|troll|jail|prison)/i;

// Filters out African spam uploads
export const AFRICAN_SPAM_RE =
  /(afrobeats?|amapiano|naija|nigeria|nigerian|ghana|ghanaian|swahili|bongo\s+flava|african\s+hits|african\s+music|african\s+pop|afro\s+pop|afro\s+mix|afro\s+fusion|east\s+africa|west\s+africa|congo)/i;

// Filters out compilations, full albums, and mixes
export const COMPILATION_OR_MIX_RE =
  /(greatest\s+hits|the\s+best\s+of|best\s+of|top\s+hits|compilation|collection|anthology|various\s+artists|mega\s*mix|mashup|non\s*stop|remix\s+202\d|подборка|сборник|дискография|jukebox|medley|top\s+\d+|songs\s+of\s+the|hits\s+202\d|all\s+hits|full\s+album)/i;

export const JUNK_TITLE_RE =
  /(karaoke|instrumental|tribute|cover\s+version|ringtone|slowed|reverb|bass boost|nightcore|speed up|sped up)/i;

/**
 * Extracts and normalizes all artist names associated with a track (including collaborators).
 */
function getAllArtistTokens(track: Track): string[] {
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
    for (const p of parts) {
      set.add(p);
    }
  }

  return Array.from(set);
}

function isValidListeningTrack(track: Track): boolean {
  if (!track.id || !track.title || !track.coverUrl) return false;
  if (
    track.durationMs > 0 &&
    (track.durationMs < 50_000 || track.durationMs > 480_000)
  ) {
    return false;
  }
  if (track.audioVariant === "music-video") return false;
  if (isAiOrSlopTrack(track)) return false;
  const artStr = track.artists || "";
  if (AI_OR_TROLL_RE.test(track.title) || AI_OR_TROLL_RE.test(artStr))
    return false;
  if (FNF_AND_MEME_RE.test(track.title) || FNF_AND_MEME_RE.test(artStr))
    return false;
  if (AFRICAN_SPAM_RE.test(track.title) || AFRICAN_SPAM_RE.test(artStr))
    return false;
  if (COMPILATION_OR_MIX_RE.test(track.title)) return false;
  if (JUNK_TITLE_RE.test(track.title) || isDerivativeVariant(track.title))
    return false;
  return true;
}

/**
 * Strict diversity filter: permits at most 1 track per artist across the entire carousel.
 * If ANY artist on the track (primary or collaborator) has already been seen, the track is skipped.
 */
function filterDiverseTracks(
  rawTracks: Track[],
  seenArtists: Set<string> = new Set<string>(),
): Track[] {
  const diverse: Track[] = [];

  for (const track of rawTracks) {
    if (!isValidListeningTrack(track)) continue;

    const tokens = getAllArtistTokens(track);
    if (tokens.length === 0) continue;

    const alreadyAppeared = tokens.some((artist) => seenArtists.has(artist));
    if (alreadyAppeared) continue;

    for (const artist of tokens) {
      seenArtists.add(artist);
    }
    diverse.push(track);
  }

  return diverse;
}

const CLEAN_HISTORY_FALLBACK_ARTISTS = [
  "The Weeknd",
  "Billie Eilish",
  "Kendrick Lamar",
  "Sabrina Carpenter",
  "Post Malone",
  "Bruno Mars",
  "Lady Gaga",
  "Charli xcx",
  "Chappell Roan",
  "Taylor Swift",
  "Dua Lipa",
  "Olivia Rodrigo",
  "Hozier",
  "SZA",
];

export function useListeningNow() {
  const { data, isLoading } = useCachedResource(
    "home:listening-now:v7",
    async () => {
      const globalSeenArtists = new Set<string>();
      const seenIds = new Set<string>();
      const accumulatedTracks: Track[] = [];

      const appendDiverse = (candidates: Track[]) => {
        const filtered = filterDiverseTracks(
          candidates.filter((t) => !seenIds.has(t.id)),
          globalSeenArtists,
        );
        for (const t of filtered) {
          if (accumulatedTracks.length >= LISTENING_NOW_LIMIT) break;
          seenIds.add(t.id);
          accumulatedTracks.push(t);
        }
      };

      // 1. Personalized taste-graph radio recommendations (YouTube & SoundCloud)
      try {
        const tasteGraph = await discoverUserTasteGraph();
        if (tasteGraph.radioTracks.length > 0) {
          appendDiverse(tasteGraph.radioTracks);
        }

        // 2. Top tracks from favorite & related scene artists if we still need more
        if (accumulatedTracks.length < LISTENING_NOW_LIMIT) {
          const favRefs = await getUserFavoriteArtistRefs();
          const candidateArtistIds: string[] = [];
          const seenArtId = new Set<string>();
          for (const ref of [...favRefs, ...tasteGraph.relatedArtists]) {
            if (!ref.id || seenArtId.has(ref.id)) continue;
            if (globalSeenArtists.has(ref.name.toLowerCase())) continue;
            seenArtId.add(ref.id);
            candidateArtistIds.push(ref.id);
            if (candidateArtistIds.length >= 8) break;
          }

          if (candidateArtistIds.length > 0) {
            const artistResults = await Promise.allSettled(
              candidateArtistIds.map((id) => api.getArtist(id)),
            );
            for (const res of artistResults) {
              if (accumulatedTracks.length >= LISTENING_NOW_LIMIT) break;
              if (res.status !== "fulfilled" || !res.value?.tracks?.length)
                continue;
              appendDiverse(res.value.tracks.slice(0, 5).map(toClientTrack));
            }
          }
        }
      } catch {
        // Fall back to clean popular tracks
      }

      if (accumulatedTracks.length >= LISTENING_NOW_LIMIT) {
        return accumulatedTracks.slice(0, LISTENING_NOW_LIMIT);
      }

      // 3. Server API fallback if available
      const windows: Array<"12h" | "24h" | "7d" | "all"> = [
        "12h",
        "24h",
        "7d",
        "all",
      ];
      for (const win of windows) {
        if (accumulatedTracks.length >= LISTENING_NOW_LIMIT) break;
        try {
          const response = await api.getPopularTracks(
            win,
            LISTENING_NOW_LIMIT * 2,
          );
          if (response?.items && response.items.length > 0) {
            appendDiverse(
              response.items.map((entry) => toClientTrack(entry.track)),
            );
          }
        } catch {
          // try next time window
        }
      }

      // 4. Cold-start fallback in parallel batches when library & server are empty
      if (accumulatedTracks.length < LISTENING_NOW_LIMIT) {
        const remaining = CLEAN_HISTORY_FALLBACK_ARTISTS.filter(
          (a) => !globalSeenArtists.has(a.toLowerCase()),
        );
        for (let i = 0; i < remaining.length; i += 5) {
          if (accumulatedTracks.length >= LISTENING_NOW_LIMIT) break;
          const batch = remaining.slice(i, i + 5);
          const searches = await Promise.allSettled(
            batch.map((artistName) => searchRaw(`${artistName} song`, "track")),
          );
          searches.forEach((res, idx) => {
            if (
              accumulatedTracks.length >= LISTENING_NOW_LIMIT ||
              res.status !== "fulfilled"
            ) {
              return;
            }
            const artistName = batch[idx]!;
            for (const item of res.value) {
              if (item.type !== "track" || !item.id || !item.title) continue;
              const clientTrack: Track = {
                id: item.id,
                title: item.title,
                artists:
                  item.artists?.map((a) => a.name).join(", ") || artistName,
                coverUrl:
                  typeof item.cover === "string"
                    ? item.cover
                    : (item.cover?.url ?? ""),
                durationMs: item.durationMs || 0,
                playCount: 0,
                ...(item.artists?.length ? { artistList: item.artists } : {}),
              };
              const before = accumulatedTracks.length;
              appendDiverse([clientTrack]);
              if (accumulatedTracks.length > before) break;
            }
          });
        }
      }

      return accumulatedTracks.slice(0, LISTENING_NOW_LIMIT);
    },
    LISTENING_NOW_POLICY,
  );

  const tracks = useMemo<Track[]>(
    () =>
      [...(data ?? [])]
        .sort((a, b) => rankOf(a.id) - rankOf(b.id))
        .slice(0, LISTENING_NOW_LIMIT),
    [data],
  );

  return { tracks, isLoading };
}
