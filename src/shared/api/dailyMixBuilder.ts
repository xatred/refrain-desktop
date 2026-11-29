import type { ApiTrack, DailyMixItem, Track } from "@/shared/contracts";
import { isAiOrSlopTrack } from "@/shared/media/aiMusicFilter";

const TARGET_MIX_SIZE = 16;
const MAX_DAILY_MIXES = 4;
const MIN_RADIO_DURATION_MS = 50_000;
const MAX_RADIO_DURATION_MS = 480_000;
const STRICT_PER_ARTIST_CAP = 2;
const RELAXED_PER_ARTIST_CAP = 3;

const VARIANT_TAG_RE =
  /\b(slowed|sped\s*up|speed\s*up|reverb|nightcore|8d\s*audio|instrumental|karaoke|bass\s*boosted|chopped|screwed|looped|1\s*hour|extended\s*mix)\b/i;

const SPAM_OR_OFFGENRE_RE =
  /\b(ai\s*music|ai\s*cover|suno|udio|fnf|friday\s*night\s*funkin|skibidi|type\s*beat|free\s*for\s*profit|royalty\s*free|no\s*copyright|ncs\s*release|podcast|episode|reaction|tutorial|lesson|full\s*album|greatest\s*hits|best\s*of|top\s*hits|mega\s*mix|mashup|non\s*stop|подборка|сборник|дискография|jukebox|tribute|ringtone)\b/i;

const PLACEHOLDER_ARTISTS = new Set([
  "unknown",
  "unknown artist",
  "various artists",
  "неизвестен",
  "неизвестный исполнитель",
]);

const PARENTHETICAL_RE = /\s*([[(][^)\]]*[)\]])/g;
const TRAILING_DASH_VARIANT_RE =
  /\s+-\s+(slowed|sped\s*up|reverb|nightcore|remix|instrumental|acoustic|live|radio\s*edit|remaster(?:ed)?).*$/i;
const FEAT_RE = /\s*\b(?:feat\.?|ft\.?|featuring)\b.*$/i;

export function normalizeTrackTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(PARENTHETICAL_RE, "")
    .replace(TRAILING_DASH_VARIANT_RE, "")
    .replace(FEAT_RE, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isDerivativeVariant(title: string): boolean {
  return VARIANT_TAG_RE.test(title);
}

export function primaryArtistKey(track: Pick<Track, "artists">): string {
  const raw = track.artists?.[0]?.name || "";
  return raw.split(/[,&/]/)[0].trim().toLowerCase();
}

function allArtistKeys(track: Pick<Track, "artists">): string[] {
  const keys: string[] = [];
  for (const a of track.artists || []) {
    const clean = a.name?.split(/[,&/]/)[0]?.trim().toLowerCase();
    if (clean && !PLACEHOLDER_ARTISTS.has(clean)) keys.push(clean);
  }
  return keys;
}

function hasVerifiedArtistId(track: Pick<Track, "artists">): boolean {
  const id = track.artists?.[0]?.id?.trim() || "";
  return Boolean(
    id && id !== "unknown" && !id.startsWith("artist_") && id.length >= 2,
  );
}

function trackSignature(track: Pick<Track, "title" | "artists">): string {
  const title = normalizeTrackTitle(track.title);
  const artist = primaryArtistKey(track);
  return `${artist}::${title}`;
}

function isReasonableDuration(durationMs: number): boolean {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return true;
  return (
    durationMs >= MIN_RADIO_DURATION_MS && durationMs <= MAX_RADIO_DURATION_MS
  );
}

function isJunkOrSpamTrack(track: Track): boolean {
  const primary = primaryArtistKey(track);
  if (!primary || PLACEHOLDER_ARTISTS.has(primary)) return true;
  if (isAiOrSlopTrack(track)) return true;
  if (SPAM_OR_OFFGENRE_RE.test(track.title)) return true;
  const artistNames = (track.artists || []).map((a) => a.name).join(" ");
  if (SPAM_OR_OFFGENRE_RE.test(artistNames)) return true;
  return false;
}

export function interleaveByArtist<T extends Pick<Track, "artists" | "id">>(
  seed: T,
  rest: T[],
): T[] {
  const buckets = new Map<string, T[]>();
  const order: string[] = [];

  for (const track of rest) {
    const key = primaryArtistKey(track) || `__id_${track.id}`;
    const list = buckets.get(key);
    if (list) {
      list.push(track);
    } else {
      buckets.set(key, [track]);
      order.push(key);
    }
  }

  const seedArtist = primaryArtistKey(seed);
  // Start interleaving with artists different from the seed so track #2 isn't back-to-back same artist
  const rotatedOrder = [
    ...order.filter((k) => k !== seedArtist),
    ...order.filter((k) => k === seedArtist),
  ];

  const result: T[] = [seed];
  let added = true;
  while (added) {
    added = false;
    for (const key of rotatedOrder) {
      const queue = buckets.get(key);
      if (!queue || queue.length === 0) continue;
      const lastArtist = primaryArtistKey(result[result.length - 1]!);
      if (
        key === lastArtist &&
        rotatedOrder.some((k) => k !== key && (buckets.get(k)?.length ?? 0) > 0)
      ) {
        continue;
      }
      result.push(queue.shift()!);
      added = true;
    }
    // Drain any leftover from a single artist if no other artists remain
    if (!added) {
      for (const key of rotatedOrder) {
        const queue = buckets.get(key);
        if (queue && queue.length > 0) {
          result.push(queue.shift()!);
          added = true;
          break;
        }
      }
    }
  }

  return result;
}

export interface SeedRadioInput {
  seed: ApiTrack;
  radioTracks: Track[];
  seedArtistTracks?: Track[];
}

export function buildDailyMixesFromRadios(
  inputs: SeedRadioInput[],
  libraryPool: ApiTrack[] = [],
  targetSize: number = TARGET_MIX_SIZE,
  maxMixes: number = MAX_DAILY_MIXES,
): DailyMixItem[] {
  const globalUsedIds = new Set<string>();
  const globalUsedSignatures = new Set<string>();
  const usedCovers = new Set<string>();
  const mixes: DailyMixItem[] = [];

  // Index user library tracks & artists so taste overlap can be rewarded
  const libraryByArtist = new Map<string, ApiTrack[]>();
  const libraryArtistKeys = new Set<string>();
  const libraryTrackIds = new Set<string>();
  for (const libTrack of libraryPool) {
    if (libTrack.id) libraryTrackIds.add(libTrack.id);
    for (const key of allArtistKeys(libTrack)) {
      libraryArtistKeys.add(key);
    }
    const key = primaryArtistKey(libTrack);
    if (!key) continue;
    const list = libraryByArtist.get(key);
    if (list) list.push(libTrack);
    else libraryByArtist.set(key, [libTrack]);
  }

  // Count how many distinct seed radios independently surface each artist in top positions
  const artistSeedSpread = new Map<string, number>();
  for (const { seed, radioTracks } of inputs) {
    if (seed) {
      for (const key of allArtistKeys(seed)) {
        libraryArtistKeys.add(key);
      }
    }
    const seenInThisRadio = new Set<string>();
    for (let i = 0; i < Math.min(18, radioTracks.length); i++) {
      for (const key of allArtistKeys(radioTracks[i]!)) {
        seenInThisRadio.add(key);
      }
    }
    for (const key of seenInThisRadio) {
      artistSeedSpread.set(key, (artistSeedSpread.get(key) ?? 0) + 1);
    }
  }

  for (const { seed, radioTracks, seedArtistTracks = [] } of inputs) {
    if (mixes.length >= maxMixes) break;
    if (!seed?.id) continue;
    const seedSig = trackSignature(seed);
    if (globalUsedIds.has(seed.id)) continue;

    const allowVariants = isDerivativeVariant(seed.title);
    const seedArtistKeys = new Set(allArtistKeys(seed));

    const mixIds = new Set<string>([seed.id]);
    const mixTitles = new Set<string>([normalizeTrackTitle(seed.title)]);
    const artistCounts = new Map<string, number>();
    const primarySeedArtist = primaryArtistKey(seed);
    if (primarySeedArtist) artistCounts.set(primarySeedArtist, 1);

    const pickedRest: Track[] = [];

    const scoreCandidate = (
      track: Track,
      radioIndex: number | undefined,
      fromArtistCatalog = false,
    ): number => {
      let score =
        radioIndex !== undefined
          ? Math.max(-28, 36 - radioIndex * 2.4)
          : fromArtistCatalog
            ? 24
            : 18;

      const keys = allArtistKeys(track);
      const sharesSeedArtist = keys.some((k) => seedArtistKeys.has(k));
      const inUserLibrary = keys.some((k) => libraryArtistKeys.has(k));
      const maxSpread = keys.reduce(
        (best, k) => Math.max(best, artistSeedSpread.get(k) ?? 0),
        0,
      );

      if (sharesSeedArtist) score += 42;
      if (inUserLibrary) score += 34;
      if (libraryTrackIds.has(track.id)) score += 12;
      if (maxSpread >= 2) score += Math.min(28, (maxSpread - 1) * 16);
      if (track.album?.id) score += 16;
      if (hasVerifiedArtistId(track)) score += 10;
      if (track.cover?.url) score += 10;
      if (seed.explicit && track.explicit) score += 8;
      if (
        seed.durationMs > 0 &&
        track.durationMs > 0 &&
        Math.abs(track.durationMs - seed.durationMs) <= seed.durationMs * 0.45
      ) {
        score += 6;
      }

      if (track.audioVariant === "music-video") score -= 35;
      if (!track.album?.id && !inUserLibrary && !sharesSeedArtist) score -= 18;
      if (!hasVerifiedArtistId(track) && !inUserLibrary) score -= 24;

      return score;
    };

    const tryTake = (
      candidate: Track,
      maxPerArtist: number,
      skipGlobalCheck = false,
    ): boolean => {
      if (pickedRest.length + 1 >= targetSize) return false;
      if (!candidate?.id || mixIds.has(candidate.id)) return false;
      if (isJunkOrSpamTrack(candidate)) return false;
      if (!isReasonableDuration(candidate.durationMs)) return false;
      if (!allowVariants && isDerivativeVariant(candidate.title)) return false;

      const normTitle = normalizeTrackTitle(candidate.title);
      if (normTitle && mixTitles.has(normTitle)) return false;

      const sig = trackSignature(candidate);
      if (
        !skipGlobalCheck &&
        (globalUsedIds.has(candidate.id) || globalUsedSignatures.has(sig))
      ) {
        return false;
      }

      const artist = primaryArtistKey(candidate);
      if (artist && (artistCounts.get(artist) ?? 0) >= maxPerArtist) {
        return false;
      }

      mixIds.add(candidate.id);
      if (normTitle) mixTitles.add(normTitle);
      if (artist) artistCounts.set(artist, (artistCounts.get(artist) ?? 0) + 1);
      pickedRest.push(candidate);
      return true;
    };

    // Rank radio tracks + seed artist catalog by taste affinity instead of raw queue tail order
    const rankedCandidates: Array<{ track: Track; score: number }> = [];
    const seenScoredIds = new Set<string>();

    radioTracks.forEach((item, idx) => {
      if (!item?.id || seenScoredIds.has(item.id)) return;
      seenScoredIds.add(item.id);
      rankedCandidates.push({
        track: item,
        score: scoreCandidate(item, idx, false),
      });
    });

    seedArtistTracks.slice(0, 12).forEach((item) => {
      if (!item?.id || seenScoredIds.has(item.id)) return;
      seenScoredIds.add(item.id);
      rankedCandidates.push({
        track: item,
        score: scoreCandidate(item, undefined, true),
      });
    });

    rankedCandidates.sort((a, b) => b.score - a.score);

    // Pass 1: high-confidence matches only (drops low-affinity YouTube tail filler)
    for (const { track, score } of rankedCandidates) {
      if (score < 12) continue;
      if (track.audioVariant === "music-video") continue;
      tryTake(track, STRICT_PER_ARTIST_CAP, false);
    }

    // Pass 2: sprinkle up to 2 related liked/library tracks by artists present in this mix
    const matchingLibTracks: ApiTrack[] = [];
    for (const artistKey of artistCounts.keys()) {
      const libMatches = libraryByArtist.get(artistKey) || [];
      for (const libTrack of libMatches) {
        if (!mixIds.has(libTrack.id)) matchingLibTracks.push(libTrack);
      }
    }
    let bonusAdded = 0;
    for (const bonus of matchingLibTracks) {
      if (bonusAdded >= 2) break;
      if (tryTake(bonus, RELAXED_PER_ARTIST_CAP, false)) {
        bonusAdded++;
      }
    }

    // Pass 3: relax score/artist threshold only if mix still needs tracks
    if (pickedRest.length + 1 < targetSize) {
      for (const { track } of rankedCandidates) {
        tryTake(track, RELAXED_PER_ARTIST_CAP, false);
      }
    }

    // Pass 4: if cross-mix deduplication left the mix too short, borrow shared tracks up to minHealthySize
    const minHealthySize = Math.min(8, Math.max(3, Math.ceil(targetSize / 2)));
    if (pickedRest.length + 1 < minHealthySize) {
      for (const { track } of rankedCandidates) {
        if (pickedRest.length + 1 >= minHealthySize) break;
        tryTake(track, RELAXED_PER_ARTIST_CAP, true);
      }
    }

    if (pickedRest.length === 0) continue;

    const orderedTracks = interleaveByArtist(seed, pickedRest);
    for (const track of orderedTracks) {
      globalUsedIds.add(track.id);
      globalUsedSignatures.add(trackSignature(track));
    }
    globalUsedSignatures.add(seedSig);

    const artists: string[] = [];
    const seenArtists = new Set<string>();
    for (const t of orderedTracks) {
      for (const a of t.artists || []) {
        const name = a.name?.trim();
        if (!name || seenArtists.has(name.toLowerCase())) continue;
        seenArtists.add(name.toLowerCase());
        artists.push(name);
        if (artists.length >= 4) break;
      }
      if (artists.length >= 4) break;
    }

    const freshCover = orderedTracks.find(
      (t) => t.cover?.url && !usedCovers.has(t.cover.url),
    )?.cover;
    const cover = freshCover ?? seed.cover ?? orderedTracks[0]?.cover;
    if (cover?.url) usedCovers.add(cover.url);

    const mixNum = mixes.length + 1;
    const seedArtist = seed.artists?.[0]?.name?.trim();
    const description = seedArtist
      ? `На основе «${seed.title}» — ${seedArtist}`
      : `На основе «${seed.title}»`;

    mixes.push({
      id: `daily-mix-${mixNum}`,
      title: `Daily Mix ${mixNum}`,
      description,
      clusterArtists: artists,
      trackCount: orderedTracks.length,
      cover,
      tracks: orderedTracks,
    });
  }

  return mixes;
}
