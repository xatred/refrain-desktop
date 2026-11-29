import type { LyricsCandidate } from "@/shared/contracts/lyrics";

export function cleanTrackTitle(title: string): string {
  return title
    .replace(
      /\s*[([](official\s*(music\s*)?video|audio|remastered|lyric(s)?(\s*video)?|visualizer|prod\.[^)]+|explicit)[)\]]/gi,
      "",
    )
    .replace(/\s*(feat\.|ft\.)\s+[^([]+/gi, "")
    .trim();
}

interface LrclibRecord {
  id?: number;
  trackName?: string;
  artistName?: string;
  albumName?: string;
  duration?: number;
  instrumental?: boolean;
  plainLyrics?: string;
  syncedLyrics?: string;
}

export async function fetchLrclibLyrics(
  title: string,
  artist: string,
  durationMs?: number,
  signal?: AbortSignal,
): Promise<LyricsCandidate | null> {
  const cleanTitle = cleanTrackTitle(title);
  const cleanArtist = artist.split(/[,&/]/)[0].trim();
  const durationSec =
    durationMs && durationMs > 0 ? Math.round(durationMs / 1000) : undefined;

  const tryGet = async (): Promise<LrclibRecord | null> => {
    try {
      const params = new URLSearchParams({
        track_name: cleanTitle,
        artist_name: cleanArtist,
        ...(durationSec ? { duration: String(durationSec) } : {}),
      });
      const res = await fetch(
        `https://lrclib.net/api/get?${params.toString()}`,
        {
          signal: signal
            ? AbortSignal.any([signal, AbortSignal.timeout(4000)])
            : AbortSignal.timeout(4000),
          headers: {
            "User-Agent": "refrain (https://github.com/xatred/refrain-desktop)",
          },
        },
      );
      if (res.ok) {
        return (await res.json()) as LrclibRecord;
      }
    } catch {}
    return null;
  };

  const trySearch = async (): Promise<LrclibRecord | null> => {
    try {
      const query = `${cleanArtist} ${cleanTitle}`.trim();
      const params = new URLSearchParams({ q: query });
      const res = await fetch(
        `https://lrclib.net/api/search?${params.toString()}`,
        {
          signal: signal
            ? AbortSignal.any([signal, AbortSignal.timeout(4000)])
            : AbortSignal.timeout(4000),
          headers: {
            "User-Agent": "refrain (https://github.com/xatred/refrain-desktop)",
          },
        },
      );
      if (res.ok) {
        const items = (await res.json()) as LrclibRecord[];
        if (Array.isArray(items) && items.length > 0) {
          // Prefer item with synced lyrics and closest duration
          if (durationSec) {
            items.sort((a, b) => {
              const aSynced = Boolean(a.syncedLyrics);
              const bSynced = Boolean(b.syncedLyrics);
              if (aSynced !== bSynced) return bSynced ? 1 : -1;
              const aDiff = Math.abs((a.duration ?? 0) - durationSec);
              const bDiff = Math.abs((b.duration ?? 0) - durationSec);
              return aDiff - bDiff;
            });
          }
          return items[0];
        }
      }
    } catch {}
    return null;
  };

  const record = (await tryGet()) || (await trySearch());
  if (!record) return null;

  const hasSynced = Boolean(
    record.syncedLyrics && record.syncedLyrics.trim().length > 0,
  );
  const content = hasSynced ? record.syncedLyrics! : record.plainLyrics || "";
  if (!content.trim() && !record.instrumental) return null;

  return {
    provider: "LRCLIB",
    syncLevel: hasSynced ? "line_level" : "plain",
    contentKind: hasSynced ? "line_synced" : "plain",
    lyrics: {
      format: hasSynced ? "lrc" : "plain",
      content,
    },
    quality: {
      total: hasSynced ? 85 : 50,
      match: 100,
      content: 100,
      sync: hasSynced ? 70 : 0,
      source: 80,
      reasons: ["Direct LRCLIB fetch"],
    },
    topPriority: false,
  };
}
