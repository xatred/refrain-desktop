import type { ArtistDetails, Track } from "@/shared/contracts";
import { parseMonthlyListenersCount } from "@/shared/youtube/innertube/monthlyListeners";

/**
 * Matches explicit AI music generators, synthetic voice clones, and known
 * AI-slop / spam keywords across English and Russian titles, artists, and bios.
 */
export const AI_MUSIC_RE =
  /(?:^|[\s([\-–—.,/#|])(suno(?:\.?ai)?|udio(?:\.?ai)?|aiva|boomy|mubert|soundraw|riffusion|loudly|beatoven|musicgen|audiocraft|aimusic|ai[\s_-]*(?:music|generated|song|cover|voice|vocals?|artist|remix|version|track|beats?|audio|band|singer)|made[\s_-]+with[\s_-]+ai|created[\s_-]+with[\s_-]+ai|generated[\s_-]+(?:by|with)[\s_-]+ai|powered[\s_-]+by[\s_-]+ai|voice[\s_-]*clone|rvc[\s_-]*(?:ai|cover|model)|synthetic[\s_-]*(?:audio|music|vocals)|нейросеть|нейромузыка|нейропесня|нейрокавер|ии[\s_-]*(?:музыка|кавер|песня|трек)|сгенерировано[\s_-]+ии|single use music|heavenly vocals|bigdawgf00k|r\.\s*kelly 2026|velvet sundown|ai music producer)(?:$|[\s)\]\-–—.,/#|!?])/i;

export const NON_MUSIC_SPAM_RE =
  /\b(type\s*beat|free\s*for\s*profit|royalty\s*free|no\s*copyright|ncs\s*release|podcast|audiobook|episode|reaction|tutorial|lesson|full\s*album|greatest\s+hits|the\s+best\s+of|best\s+of|top\s+hits|mega\s*mix|mashup|non\s*stop|подборка|сборник|дискография|jukebox|tribute|ringtone|white\s*noise|sleep\s*sounds|rain\s*sounds|asmr)\b/i;

const PLACEHOLDER_ARTISTS = new Set([
  "unknown",
  "unknown artist",
  "various artists",
  "неизвестен",
  "неизвестный исполнитель",
]);

function extractArtistText(
  artists: Track["artists"] | string | undefined,
): string {
  if (!artists) return "";
  if (typeof artists === "string") return artists;
  if (Array.isArray(artists)) {
    return artists
      .map((a) => (typeof a === "string" ? a : a?.name || ""))
      .filter(Boolean)
      .join(", ");
  }
  return "";
}

export function isAiOrSlopText(value: string | undefined | null): boolean {
  if (!value) return false;
  return AI_MUSIC_RE.test(value);
}

export function isAiOrSlopMetadata(
  title: string | undefined | null,
  artists?: Track["artists"] | string | null,
  albumTitle?: string | null,
): boolean {
  const artistStr = extractArtistText(artists ?? undefined);
  if (artistStr && PLACEHOLDER_ARTISTS.has(artistStr.trim().toLowerCase())) {
    return true;
  }
  return (
    isAiOrSlopText(title) ||
    isAiOrSlopText(artistStr) ||
    isAiOrSlopText(albumTitle) ||
    NON_MUSIC_SPAM_RE.test(title || "") ||
    NON_MUSIC_SPAM_RE.test(artistStr)
  );
}

export function isAiOrSlopTrack(track: {
  title?: string;
  artists?: Track["artists"] | string;
  album?: { title?: string };
}): boolean {
  return isAiOrSlopMetadata(track.title, track.artists, track.album?.title);
}

const AI_CHECK_MIN_YEAR = 2025;
const VERIFIED_AUDIENCE_FLOOR = 50_000;
const NEW_ARTIST_SAFE_LISTENERS = 12_000;
const NEW_ARTIST_SAFE_FOLLOWERS = 2_000;

/**
 * Evaluates an artist profile for explicit AI disclosures or classic
 * zero-history 2025/2026 DistroKid single-farm AI slop signals.
 * Artists explicitly present in `trustedArtistKeys` bypass heuristic gating
 * unless they explicitly self-declare as AI.
 */
export function isSuspectAiArtist(
  details: ArtistDetails,
  trustedArtistKeys?: Set<string>,
): boolean {
  const nameKey = details.name.trim().toLowerCase();
  if (isAiOrSlopText(details.name) || isAiOrSlopText(details.bio)) {
    return true;
  }

  // Flag if multiple top tracks or releases explicitly declare AI tools
  const aiTaggedTracks = (details.tracks || [])
    .slice(0, 8)
    .filter((t) => isAiOrSlopText(t.title)).length;
  if (aiTaggedTracks >= 2) return true;

  if (trustedArtistKeys?.has(nameKey)) {
    return false;
  }

  const followers = details.followers ?? 0;

  // SoundCloud profiles lack YouTube album/year shelves; apply lightweight ghost/spam check
  if (details.id.startsWith("sc:")) {
    return followers < 300 && (details.tracks?.length ?? 0) <= 2;
  }

  const listeners = parseMonthlyListenersCount(details.monthlyListeners);
  const albums = details.albums || [];
  const singles = details.singles || [];

  const hasPre2025Release =
    albums.some(
      (a) => typeof a.year === "number" && a.year < AI_CHECK_MIN_YEAR,
    ) ||
    singles.some(
      (s) => typeof s.year === "number" && s.year < AI_CHECK_MIN_YEAR,
    );

  // Established artists (>= 50k monthly listeners or pre-2025 releases with albums) pass cleanly
  if (
    details.verified ||
    (listeners !== undefined && listeners >= VERIFIED_AUDIENCE_FLOOR)
  ) {
    return false;
  }

  // Ghost / throwaway upload channel with virtually no audience or catalog
  if (
    listeners === undefined &&
    followers < 500 &&
    albums.length === 0 &&
    (details.tracks?.length ?? 0) <= 2
  ) {
    return true;
  }

  // Brand-new 2025+ album-less single-spam farms (typical Suno/Udio/DistroKid churn)
  if (albums.length === 0 && !hasPre2025Release) {
    if (singles.length >= 6) return true;
    if (
      (listeners === undefined || listeners < NEW_ARTIST_SAFE_LISTENERS) &&
      followers < NEW_ARTIST_SAFE_FOLLOWERS
    ) {
      return true;
    }
  }

  return false;
}

const artistVerdictCache = new Map<string, boolean>();

export function clearAiArtistCache(): void {
  artistVerdictCache.clear();
}

/**
 * Checks a batch of candidate artist IDs against `fetchArtist` (cached per session).
 * Returns the Set of artist IDs flagged as AI/slop.
 */
export async function findSuspectAiArtistIds(
  artistIds: string[],
  fetchArtist: (id: string) => Promise<ArtistDetails | null | undefined>,
  trustedArtistKeys?: Set<string>,
): Promise<Set<string>> {
  const flagged = new Set<string>();
  const toFetch: string[] = [];

  for (const rawId of artistIds) {
    const id = rawId.trim();
    if (!id || id === "unknown" || id.startsWith("artist_")) continue;
    const cached = artistVerdictCache.get(id);
    if (cached !== undefined) {
      if (cached) flagged.add(id);
      continue;
    }
    if (!toFetch.includes(id)) toFetch.push(id);
  }

  for (let i = 0; i < toFetch.length; i += 6) {
    const batch = toFetch.slice(i, i + 6);
    const results = await Promise.allSettled(
      batch.map((id) => fetchArtist(id)),
    );
    results.forEach((res, idx) => {
      const id = batch[idx]!;
      if (res.status === "fulfilled" && res.value) {
        const suspect = isSuspectAiArtist(res.value, trustedArtistKeys);
        artistVerdictCache.set(id, suspect);
        if (suspect) flagged.add(id);
      }
    });
  }

  return flagged;
}
