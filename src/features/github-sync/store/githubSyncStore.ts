import { create } from "zustand";
import { localLibrary } from "@/shared/api/localLibrary";
import { toAccountAvatarUrl } from "@/shared/api/api";
import { clientCatalog } from "@/shared/api/clientCatalog";
import { preloadCoverArt } from "@/features/covers";
import type { Track } from "@/shared/types";
import {
  applyRestoredLikesCache,
  likedTracksSnapshot,
  readLocalLikes,
  writeLocalLikes,
} from "@/features/library/hooks/useLikedTracks";
import { invalidateScreenCacheByPrefix } from "@/shared/cache/screenCache";
import { queryCache } from "@/shared/cache/queryCache";
import { usePlayerStore } from "@/features/player/store/playerStore";
import {
  EQ_MAX_CUSTOM_PRESETS,
  normalizeEqCustomPresets,
  type EqCustomPreset,
} from "@/features/player/engine/equalizer";
import { createTranslatorSync, getStoredLocale } from "@/languages";

function gt(key: string, vars?: Record<string, string | number>): string {
  return createTranslatorSync(getStoredLocale())(
    `settings.github.${key}`,
    vars,
  );
}

export interface GitHubUser {
  login: string;
  name?: string;
  avatar_url: string;
  html_url: string;
  public_gists: number;
}

export interface BackupTrack {
  id: string;
  title: string;
  artists: string;
  coverUrl?: string;
  durationMs?: number;
}

export interface BackupPlaylistTrack {
  id: string;
  title: string;
  artists?: string;
  coverUrl?: string;
  durationMs?: number;
}

export interface BackupPlaylist {
  id: string;
  title: string;
  description?: string;
  trackIds: string[];
  tracks?: BackupPlaylistTrack[];
}

export interface BackupAlbum {
  id: string;
  title: string;
  artists?: string;
  coverUrl?: string;
  snapshot?: Record<string, unknown>;
}

export interface BackupArtist {
  id: string;
  name: string;
  imageUrl?: string;
  snapshot?: Record<string, unknown>;
}

export interface RefrainCloudBackup {
  refrainVersion: string;
  exportedAt: string;
  tracksCount: number;
  likedTracks: BackupTrack[];
  playlists: BackupPlaylist[];
  albums?: BackupAlbum[];
  artists?: BackupArtist[];
  eqCustomPresets?: EqCustomPreset[];
}

export interface GitHubCloudSummary {
  gistId: string;
  gistUrl: string;
  updatedAt: string;
  tracksCount: number;
  playlistsCount: number;
  albumsCount: number;
  artistsCount: number;
  eqPresetsCount: number;
}

export type RestoreMode = "merge" | "replace";

export interface BackupOptions {
  force?: boolean;
  silent?: boolean;
}

export interface RestoreOptions {
  mode?: RestoreMode;
}

interface GitHubSyncState {
  token: string;
  user: GitHubUser | null;
  hasGistScope: boolean | null;
  autoSync: boolean;
  isValidating: boolean;
  isCheckingCloud: boolean;
  isSyncing: boolean;
  status: "idle" | "loading" | "success" | "error";
  statusMessage: string | null;
  lastBackupAt: string | null;
  gistId: string | null;
  gistUrl: string | null;
  cloudSummary: GitHubCloudSummary | null;

  setToken: (token: string) => void;
  setAutoSync: (enabled: boolean) => void;
  disconnect: () => void;
  verifyToken: (tokenOverride?: string) => Promise<boolean>;
  refreshCloudSummary: () => Promise<GitHubCloudSummary | null>;
  backupToGitHub: (options?: BackupOptions) => Promise<boolean>;
  restoreFromGitHub: (
    targetGistIdOverride?: string,
    options?: RestoreOptions,
  ) => Promise<boolean>;
  exportBackupPayload: () => RefrainCloudBackup;
  importBackupJson: (
    rawContent: string,
    options?: RestoreOptions,
  ) => Promise<boolean>;
}

const STORAGE_TOKEN_KEY = "refrain_github_token";
const STORAGE_USER_KEY = "refrain_github_user";
const STORAGE_LAST_BACKUP = "refrain_github_last_backup";
const STORAGE_GIST_ID = "refrain_github_gist_id";
const STORAGE_AUTO_SYNC = "refrain_github_autosync";
const GIST_FILENAME = "refrain-backup.json";
const GIST_DESCRIPTION = "refrain music player cloud backup";
const GITHUB_ACCEPT = "application/vnd.github.v3+json";
const AUTO_SYNC_DEBOUNCE_MS = 12_000;
const RESOLVE_BATCH_SIZE = 5;
const COMPACT_THRESHOLD_BYTES = 750_000;

let suppressAutoSyncUntil = 0;
let autoSyncTimer: ReturnType<typeof setTimeout> | null = null;
let autoSyncInitialized = false;

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

function getGitHubTokenBridge() {
  if (typeof window === "undefined") return null;
  return window.refrainElectron?.githubToken ?? null;
}

function readStoredGitHubToken(): string {
  const bridge = getGitHubTokenBridge();
  if (!bridge) return readStorage(STORAGE_TOKEN_KEY) || "";
  let stored = "";
  try {
    stored = bridge.get() || "";
  } catch {
    stored = "";
  }
  // Migrate any legacy plaintext localStorage token once into safeStorage
  const legacy = readStorage(STORAGE_TOKEN_KEY)?.trim() || "";
  if (legacy) {
    writeStorage(STORAGE_TOKEN_KEY, null);
    if (!stored) {
      void bridge.set(legacy).catch(() => undefined);
      return legacy;
    }
  }
  return stored;
}

function writeStoredGitHubToken(token: string | null) {
  const bridge = getGitHubTokenBridge();
  if (!bridge) {
    writeStorage(STORAGE_TOKEN_KEY, token);
    return;
  }
  writeStorage(STORAGE_TOKEN_KEY, null);
  void bridge.set(token).catch(() => undefined);
}

function normalizeGitHubUser(raw: GitHubUser): GitHubUser {
  return {
    ...raw,
    avatar_url: raw.avatar_url ? toAccountAvatarUrl(raw.avatar_url, 128) : "",
  };
}

function readStoredGitHubUser(): GitHubUser | null {
  const raw = readStorage(STORAGE_USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GitHubUser>;
    if (!parsed || typeof parsed.login !== "string" || !parsed.login) {
      return null;
    }
    return normalizeGitHubUser({
      login: parsed.login,
      name: typeof parsed.name === "string" ? parsed.name : undefined,
      avatar_url:
        typeof parsed.avatar_url === "string" ? parsed.avatar_url : "",
      html_url: typeof parsed.html_url === "string" ? parsed.html_url : "",
      public_gists:
        typeof parsed.public_gists === "number" ? parsed.public_gists : 0,
    });
  } catch {
    return null;
  }
}

function writeStoredGitHubUser(user: GitHubUser | null) {
  if (!user) {
    writeStorage(STORAGE_USER_KEY, null);
    return;
  }
  writeStorage(STORAGE_USER_KEY, JSON.stringify(normalizeGitHubUser(user)));
}

function githubHeaders(
  token: string,
  jsonBody = false,
): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: GITHUB_ACCEPT,
  };
  if (jsonBody) headers["Content-Type"] = "application/json";
  return headers;
}

function formatArtists(value: unknown): string {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";
  return value
    .map((a) =>
      typeof a === "string" ? a : (a as { name?: string })?.name || "",
    )
    .filter(Boolean)
    .join(", ");
}

function normalizeCollectionArtists(artistsValue: string) {
  if (!artistsValue) return [{ id: "unknown", name: "" }];
  return [{ id: "unknown", name: artistsValue }];
}

function buildBackupPayload(): RefrainCloudBackup {
  const localLikes = readLocalLikes();
  const likedSnap = likedTracksSnapshot();
  const seenLikeIds = new Set(localLikes.map((t) => t.id));
  const combinedLikes = [...localLikes];
  if (likedSnap.fromServer) {
    for (const st of likedSnap.tracks) {
      if (st?.id && !seenLikeIds.has(st.id)) {
        seenLikeIds.add(st.id);
        combinedLikes.push(st);
      }
    }
  }
  const likedTracks: BackupTrack[] = combinedLikes.map((t) => ({
    id: t.id,
    title: t.title || "Track",
    artists: formatArtists(t.artists),
    coverUrl: t.coverUrl || "",
    durationMs: t.durationMs || 0,
  }));

  const playlists: BackupPlaylist[] = [];
  const storedPlaylists = localLibrary.listPlaylists();
  for (const p of storedPlaylists) {
    const full = localLibrary.getPlaylist(p.id);
    const items = full?.items || [];
    const tracks: BackupPlaylistTrack[] = items.map((it) => {
      const t = it.track;
      return {
        id: t.id,
        title: t.title || "Track",
        artists: formatArtists(t.artists),
        coverUrl: t.cover?.url || (t as { coverUrl?: string }).coverUrl || "",
        durationMs: t.durationMs || 0,
      };
    });

    playlists.push({
      id: p.id,
      title: p.title,
      description: p.description,
      trackIds: tracks.map((t) => t.id),
      tracks,
    });
  }

  const albums: BackupAlbum[] = [];
  const savedAlbums = (localLibrary.listSavedCollections("albums")?.items ||
    []) as Array<Record<string, unknown>>;
  const seenAlbumIds = new Set<string>();
  for (const it of savedAlbums) {
    const raw = (it.album as Record<string, unknown> | undefined) || it;
    const id = (it.id as string | undefined) || (raw.id as string | undefined);
    if (id && !seenAlbumIds.has(id)) {
      seenAlbumIds.add(id);
      const cover = raw.cover as { url?: string } | undefined;
      albums.push({
        id,
        title: (raw.title as string) || (raw.name as string) || "Album",
        artists: formatArtists(raw.artists),
        coverUrl:
          (raw.coverUrl as string) ||
          cover?.url ||
          (raw.imageUrl as string) ||
          "",
        snapshot: it,
      });
    }
  }

  const artists: BackupArtist[] = [];
  const savedArtists = (localLibrary.listSavedCollections("artists")?.items ||
    []) as Array<Record<string, unknown>>;
  const seenArtistIds = new Set<string>();
  for (const it of savedArtists) {
    const raw = (it.artist as Record<string, unknown> | undefined) || it;
    const id = (it.id as string | undefined) || (raw.id as string | undefined);
    if (
      id &&
      typeof id === "string" &&
      !id.startsWith("artist_") &&
      !seenArtistIds.has(id)
    ) {
      seenArtistIds.add(id);
      const cover = raw.cover as { url?: string } | undefined;
      artists.push({
        id,
        name: (raw.name as string) || (raw.title as string) || "Artist",
        imageUrl:
          (raw.imageUrl as string) ||
          (raw.avatarUrl as string) ||
          cover?.url ||
          "",
        snapshot: it,
      });
    }
  }

  const eqCustomPresets = normalizeEqCustomPresets(
    usePlayerStore.getState().eqCustomPresets,
  );

  return {
    refrainVersion: "1.1",
    exportedAt: new Date().toISOString(),
    tracksCount: likedTracks.length,
    likedTracks,
    playlists,
    albums,
    artists,
    ...(eqCustomPresets.length > 0 ? { eqCustomPresets } : {}),
  };
}

function summarizeBackup(
  gistId: string,
  gistUrl: string,
  backup: RefrainCloudBackup,
  fallbackUpdatedAt?: string,
): GitHubCloudSummary {
  const validArtists = (backup.artists || []).filter(
    (a) => a && typeof a.id === "string" && !a.id.startsWith("artist_"),
  );
  return {
    gistId,
    gistUrl,
    updatedAt:
      backup.exportedAt || fallbackUpdatedAt || new Date().toISOString(),
    tracksCount: backup.likedTracks?.length || 0,
    playlistsCount: backup.playlists?.length || 0,
    albumsCount: backup.albums?.length || 0,
    artistsCount: validArtists.length,
    eqPresetsCount: backup.eqCustomPresets?.length || 0,
  };
}

async function readGistBackupFile(
  gist: Record<string, unknown>,
  token: string,
): Promise<RefrainCloudBackup> {
  const files = gist.files as
    | Record<
        string,
        { content?: string; truncated?: boolean; raw_url?: string }
      >
    | undefined;
  const file = files?.[GIST_FILENAME];
  if (!file) {
    throw new Error(gt("status_file_missing_in_gist"));
  }

  let rawContent = file.content || "";
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!rawRes.ok) {
      throw new Error(
        gt("status_gist_download_failed", { status: rawRes.status }),
      );
    }
    rawContent = await rawRes.text();
  }

  if (!rawContent) {
    throw new Error(gt("status_file_empty"));
  }

  return JSON.parse(rawContent) as RefrainCloudBackup;
}

async function findMatchingGist(
  token: string,
): Promise<Record<string, unknown> | null> {
  for (let page = 1; page <= 3; page++) {
    const res = await fetch(
      `https://api.github.com/gists?per_page=100&page=${page}`,
      { headers: githubHeaders(token) },
    );
    if (!res.ok) {
      throw new Error(`Failed to list gists (${res.status})`);
    }
    const gists = (await res.json()) as Array<Record<string, unknown>>;
    const match = gists.find(
      (g) =>
        g.description === GIST_DESCRIPTION ||
        Boolean(
          (g.files as Record<string, unknown> | undefined)?.[GIST_FILENAME],
        ),
    );
    if (match) return match;
    if (gists.length < 100) break;
  }
  return null;
}

async function createSecretBackupGist(
  token: string,
  content: string,
): Promise<{ id: string; html_url: string }> {
  const res = await fetch("https://api.github.com/gists", {
    method: "POST",
    headers: githubHeaders(token, true),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: {
        [GIST_FILENAME]: { content },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to create gist (${res.status})`);
  }
  return (await res.json()) as { id: string; html_url: string };
}

async function patchBackupGist(
  token: string,
  gistId: string,
  content: string,
): Promise<Response> {
  return fetch(`https://api.github.com/gists/${gistId}`, {
    method: "PATCH",
    headers: githubHeaders(token, true),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      files: {
        [GIST_FILENAME]: { content },
      },
    }),
  });
}

async function applyBackupToLibrary(
  backup: RefrainCloudBackup,
  mode: RestoreMode,
  onProgress: (msg: string) => void,
) {
  const tracks = backup.likedTracks || [];
  const playlists = backup.playlists || [];
  const albums = backup.albums || [];
  const validArtists = (backup.artists || []).filter(
    (a) => a && typeof a.id === "string" && !a.id.startsWith("artist_"),
  );

  // 1. Restore liked tracks (resolving incomplete metadata in bounded batches)
  onProgress(gt("status_restoring_tracks", { count: tracks.length }));
  const existingLikes = mode === "replace" ? [] : readLocalLikes();
  const likesMap = new Map<string, Track>(existingLikes.map((t) => [t.id, t]));

  const validTracks = tracks.filter((t) => Boolean(t?.id));
  for (let i = 0; i < validTracks.length; i += RESOLVE_BATCH_SIZE) {
    const chunk = validTracks.slice(i, i + RESOLVE_BATCH_SIZE);
    await Promise.all(
      chunk.map(async (track) => {
        const existing = likesMap.get(track.id);
        let title = track.title || existing?.title || "";
        let artists = track.artists || existing?.artists || "";
        let coverUrl = track.coverUrl || existing?.coverUrl || "";
        let durationMs = track.durationMs || existing?.durationMs || 0;

        if (!title || !artists || !coverUrl) {
          try {
            const snap = await clientCatalog.resolveSnapshot(track.id);
            if (snap) {
              if (snap.title) title = snap.title;
              const snapArtists = formatArtists(snap.artists);
              if (snapArtists) artists = snapArtists;
              if (snap.cover?.url) coverUrl = snap.cover.url;
              if (snap.durationMs) durationMs = snap.durationMs;
            }
          } catch {}
        }

        likesMap.set(track.id, {
          id: track.id,
          title: title || "Unknown Track",
          artists: artists || "Unknown Artist",
          coverUrl: coverUrl || "",
          durationMs,
          playCount: existing?.playCount || 0,
        });
      }),
    );
  }

  suppressAutoSyncUntil = Date.now() + 3000;
  const restoredLikes = Array.from(likesMap.values());
  writeLocalLikes(restoredLikes);
  applyRestoredLikesCache(restoredLikes, mode === "replace");

  localLibrary.runBatched(
    () => {
      if (mode === "replace") {
        localLibrary.clearPlaylists();
        localLibrary.clearSavedCollections("albums");
        localLibrary.clearSavedCollections("artists");
      }

      // 2. Restore playlists
      if (playlists.length > 0) {
        onProgress(
          gt("status_restoring_playlists", { count: playlists.length }),
        );
        const existingPlaylists = localLibrary.listPlaylists();
        const existingMap = new Map<string, string>();
        for (const ep of existingPlaylists) {
          existingMap.set(ep.title.trim().toLowerCase(), ep.id);
        }

        for (const pl of playlists) {
          if (!pl?.title) continue;
          let plId = existingMap.get(pl.title.trim().toLowerCase());
          if (!plId) {
            const created = localLibrary.createPlaylist({
              title: pl.title,
              description: pl.description,
            });
            plId = created.id;
            existingMap.set(pl.title.trim().toLowerCase(), plId);
          }

          const sourceTracks: BackupPlaylistTrack[] =
            pl.tracks && pl.tracks.length > 0
              ? pl.tracks
              : (pl.trackIds || []).map((id) => {
                  const liked = likesMap.get(id);
                  return liked
                    ? {
                        id,
                        title: liked.title,
                        artists: liked.artists,
                        coverUrl: liked.coverUrl,
                        durationMs: liked.durationMs,
                      }
                    : { id, title: "Track" };
                });

          if (plId && sourceTracks.length > 0) {
            const existingItems = localLibrary.getPlaylist(plId)?.items || [];
            const existingTrackIds = new Set(
              existingItems.map((item) => item.track.id),
            );
            for (const t of sourceTracks) {
              if (!t?.id || existingTrackIds.has(t.id)) continue;
              existingTrackIds.add(t.id);
              localLibrary.addPlaylistTrack(plId, {
                id: t.id,
                title: t.title || "Track",
                artists: normalizeCollectionArtists(t.artists || ""),
                cover: t.coverUrl
                  ? { url: t.coverUrl, width: 300, height: 300 }
                  : undefined,
                durationMs: t.durationMs || 0,
              });
            }
          }
        }
      }

      // 3. Restore saved albums
      if (albums.length > 0) {
        onProgress(gt("status_restoring_albums", { count: albums.length }));
        for (const alb of albums) {
          if (!alb?.id) continue;
          const cover = alb.coverUrl ? { url: alb.coverUrl } : undefined;
          localLibrary.saveCollection("albums", alb.id, {
            id: alb.id,
            title: alb.title,
            artists: alb.artists,
            coverUrl: alb.coverUrl,
            ...(cover ? { cover } : {}),
            ...alb.snapshot,
          });
        }
      }

      // 4. Restore followed artists (never synthetic artist_ entries)
      if (validArtists.length > 0) {
        onProgress(
          gt("status_restoring_artists", { count: validArtists.length }),
        );
        for (const art of validArtists) {
          if (!art?.id) continue;
          const cover = art.imageUrl ? { url: art.imageUrl } : undefined;
          localLibrary.saveCollection("artists", art.id, {
            id: art.id,
            name: art.name,
            title: art.name,
            imageUrl: art.imageUrl,
            ...(cover ? { cover } : {}),
            ...art.snapshot,
          });
        }
      }
    },
    { notifyOnComplete: false },
  );

  // 5. Restore custom EQ presets
  const incomingPresets = normalizeEqCustomPresets(backup.eqCustomPresets);
  if (incomingPresets.length > 0) {
    const playerState = usePlayerStore.getState();
    const basePresets = mode === "replace" ? [] : playerState.eqCustomPresets;
    const merged = [...basePresets];
    const existingIds = new Set(basePresets.map((p) => p.id));
    for (const preset of incomingPresets) {
      if (merged.length >= EQ_MAX_CUSTOM_PRESETS) break;
      if (!existingIds.has(preset.id)) {
        existingIds.add(preset.id);
        merged.push(preset);
      }
    }
    playerState.setEqCustomPresets(merged);
  }

  suppressAutoSyncUntil = Date.now() + 3000;
  invalidateScreenCacheByPrefix("library:saved:");
  queryCache.deleteByPrefix("playlist:");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("library:changed"));
  }

  return {
    tracksCount: tracks.length,
    playlistsCount: playlists.length,
    albumsCount: albums.length,
    artistsCount: validArtists.length,
    eqPresetsCount: incomingPresets.length,
  };
}

const initialStoredToken = readStoredGitHubToken();

export const useGitHubSyncStore = create<GitHubSyncState>((set, get) => ({
  token: initialStoredToken,
  user: initialStoredToken ? readStoredGitHubUser() : null,
  hasGistScope: null,
  autoSync: readStorage(STORAGE_AUTO_SYNC) === "true",
  isValidating: false,
  isCheckingCloud: false,
  isSyncing: false,
  status: "idle",
  statusMessage: null,
  lastBackupAt: readStorage(STORAGE_LAST_BACKUP),
  gistId: readStorage(STORAGE_GIST_ID),
  gistUrl: null,
  cloudSummary: null,

  setToken: (token: string) => {
    const trimmed = token.trim();
    const prev = get().token;
    writeStoredGitHubToken(trimmed || null);
    if (trimmed !== prev) {
      writeStorage(STORAGE_GIST_ID, null);
      writeStorage(STORAGE_LAST_BACKUP, null);
      writeStoredGitHubUser(null);
      set({
        token: trimmed,
        user: null,
        hasGistScope: null,
        gistId: null,
        gistUrl: null,
        lastBackupAt: null,
        cloudSummary: null,
        status: "idle",
        statusMessage: null,
      });
    } else {
      set({ token: trimmed, status: "idle", statusMessage: null });
    }
  },

  setAutoSync: (enabled: boolean) => {
    writeStorage(STORAGE_AUTO_SYNC, enabled ? "true" : "false");
    set({ autoSync: enabled });
  },

  disconnect: () => {
    if (autoSyncTimer) {
      clearTimeout(autoSyncTimer);
      autoSyncTimer = null;
    }
    writeStoredGitHubToken(null);
    writeStorage(STORAGE_LAST_BACKUP, null);
    writeStorage(STORAGE_GIST_ID, null);
    writeStorage(STORAGE_AUTO_SYNC, null);
    writeStoredGitHubUser(null);
    set({
      token: "",
      user: null,
      hasGistScope: null,
      autoSync: false,
      status: "idle",
      statusMessage: null,
      lastBackupAt: null,
      gistId: null,
      gistUrl: null,
      cloudSummary: null,
    });
  },

  verifyToken: async (tokenOverride?: string) => {
    const token = (tokenOverride ?? get().token).trim();
    if (!token) {
      writeStoredGitHubUser(null);
      set({
        user: null,
        hasGistScope: null,
        status: "idle",
        statusMessage: null,
      });
      return false;
    }

    set({
      isValidating: true,
      status: "loading",
      statusMessage: gt("status_checking_token"),
    });

    try {
      const res = await fetch("https://api.github.com/user", {
        headers: githubHeaders(token),
      });

      if (res.status === 401) {
        throw new Error(gt("status_invalid_token"));
      }
      if (res.status === 403 || res.status === 429) {
        throw new Error(gt("status_rate_limit"));
      }
      if (!res.ok) {
        throw new Error(gt("status_api_error", { status: res.status }));
      }

      // Check Classic PAT OAuth scopes when header is present
      const rawScopes = res.headers?.get?.("x-oauth-scopes");
      let hasGistScope = true;
      if (rawScopes !== null && rawScopes !== undefined) {
        const scopes = rawScopes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        hasGistScope = scopes.includes("gist");
        if (!hasGistScope) {
          writeStoredGitHubUser(null);
          set({
            user: null,
            hasGistScope: false,
            isValidating: false,
            status: "error",
            statusMessage: gt("status_missing_gist_scope"),
          });
          return false;
        }
      } else {
        // Fine-grained PAT: verify Gists endpoint access directly
        const probe = await fetch("https://api.github.com/gists?per_page=1", {
          headers: githubHeaders(token),
        });
        if (probe.status === 403 || probe.status === 404) {
          writeStoredGitHubUser(null);
          set({
            user: null,
            hasGistScope: false,
            isValidating: false,
            status: "error",
            statusMessage: gt("status_missing_gist_access"),
          });
          return false;
        }
      }

      const rawUser = (await res.json()) as GitHubUser;
      const user = normalizeGitHubUser(rawUser);
      writeStoredGitHubUser(user);
      if (user.avatar_url) {
        void preloadCoverArt(user.avatar_url);
      }
      set({
        user,
        hasGistScope: true,
        isValidating: false,
        status: "success",
        statusMessage: gt("status_connected_login", { login: user.login }),
      });

      void get().refreshCloudSummary();
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : gt("status_token_or_network_error");
      writeStoredGitHubUser(null);
      set({
        user: null,
        hasGistScope: null,
        isValidating: false,
        status: "error",
        statusMessage: message,
      });
      return false;
    }
  },

  refreshCloudSummary: async () => {
    const token = get().token;
    if (!token || get().isCheckingCloud) return null;

    set({ isCheckingCloud: true });
    try {
      let gistId = get().gistId;
      let gistObj: Record<string, unknown> | null = null;

      if (gistId) {
        const directRes = await fetch(
          `https://api.github.com/gists/${gistId}`,
          { headers: githubHeaders(token) },
        );
        if (directRes.ok) {
          gistObj = (await directRes.json()) as Record<string, unknown>;
        } else if (directRes.status === 404) {
          gistId = null;
          writeStorage(STORAGE_GIST_ID, null);
          set({ gistId: null, gistUrl: null });
        }
      }

      if (!gistObj) {
        gistObj = await findMatchingGist(token);
      }

      if (!gistObj) {
        set({ cloudSummary: null, isCheckingCloud: false });
        return null;
      }

      const resolvedId = String(gistObj.id || "");
      const resolvedUrl = String(gistObj.html_url || "");
      const backup = await readGistBackupFile(gistObj, token);
      const summary = summarizeBackup(
        resolvedId,
        resolvedUrl,
        backup,
        typeof gistObj.updated_at === "string" ? gistObj.updated_at : undefined,
      );

      writeStorage(STORAGE_GIST_ID, resolvedId);
      set({
        gistId: resolvedId,
        gistUrl: resolvedUrl,
        cloudSummary: summary,
        isCheckingCloud: false,
      });
      return summary;
    } catch {
      set({ isCheckingCloud: false });
      return null;
    }
  },

  backupToGitHub: async (options?: BackupOptions) => {
    const { token, isSyncing, cloudSummary } = get();
    if (!token || isSyncing) return false;

    const silent = Boolean(options?.silent);
    if (!silent) {
      set({
        isSyncing: true,
        status: "loading",
        statusMessage: gt("status_collecting_library"),
      });
    } else {
      set({ isSyncing: true });
    }

    try {
      const backupData = buildBackupPayload();
      const totalLocal =
        backupData.likedTracks.length +
        backupData.playlists.length +
        (backupData.albums?.length || 0) +
        (backupData.artists?.length || 0);

      // Protect against accidentally wiping an existing non-empty cloud backup with an empty local library
      const totalCloud = cloudSummary
        ? cloudSummary.tracksCount +
          cloudSummary.playlistsCount +
          cloudSummary.albumsCount +
          cloudSummary.artistsCount
        : 0;
      if (totalLocal === 0 && totalCloud > 0 && !options?.force) {
        set(
          silent
            ? { isSyncing: false }
            : {
                isSyncing: false,
                status: "error",
                statusMessage: gt("status_confirm_overwrite_empty"),
              },
        );
        return false;
      }

      if (!silent) {
        set({ statusMessage: gt("status_uploading") });
      }

      const pretty = JSON.stringify(backupData, null, 2);
      const serialized =
        pretty.length > COMPACT_THRESHOLD_BYTES
          ? JSON.stringify(backupData)
          : pretty;

      let targetGistId = get().gistId;
      if (!targetGistId) {
        const match = await findMatchingGist(token);
        if (match?.id) targetGistId = String(match.id);
      }

      let gistResultUrl = "";

      if (targetGistId) {
        const patchRes = await patchBackupGist(token, targetGistId, serialized);
        if (patchRes.status === 404) {
          // Cached gist was deleted externally: clear and fall back to search/create
          targetGistId = null;
          writeStorage(STORAGE_GIST_ID, null);
          const match = await findMatchingGist(token);
          if (match?.id) {
            targetGistId = String(match.id);
            const retryRes = await patchBackupGist(
              token,
              targetGistId,
              serialized,
            );
            if (!retryRes.ok) {
              throw new Error(`Failed to update gist (${retryRes.status})`);
            }
            const updated = (await retryRes.json()) as { html_url: string };
            gistResultUrl = updated.html_url;
          } else {
            const created = await createSecretBackupGist(token, serialized);
            targetGistId = created.id;
            gistResultUrl = created.html_url;
          }
        } else if (!patchRes.ok) {
          throw new Error(`Failed to update gist (${patchRes.status})`);
        } else {
          const updated = (await patchRes.json()) as { html_url: string };
          gistResultUrl = updated.html_url;
        }
      } else {
        const created = await createSecretBackupGist(token, serialized);
        targetGistId = created.id;
        gistResultUrl = created.html_url;
      }

      const now = new Date().toLocaleString();
      if (targetGistId) writeStorage(STORAGE_GIST_ID, targetGistId);
      writeStorage(STORAGE_LAST_BACKUP, now);

      const summary = gt("status_summary", {
        tracks: backupData.likedTracks.length,
        playlists: backupData.playlists.length,
        albums: backupData.albums?.length || 0,
        artists: backupData.artists?.length || 0,
      });
      set({
        isSyncing: false,
        gistId: targetGistId,
        gistUrl: gistResultUrl,
        lastBackupAt: now,
        cloudSummary: summarizeBackup(
          targetGistId || "",
          gistResultUrl,
          backupData,
        ),
        status: "success",
        statusMessage: gt("status_saved_to_github", { summary, time: now }),
      });
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : gt("status_network_error");
      set({
        isSyncing: false,
        status: "error",
        statusMessage: gt("status_backup_error", { error: msg }),
      });
      return false;
    }
  },

  restoreFromGitHub: async (
    targetGistIdOverride?: string,
    options?: RestoreOptions,
  ) => {
    const { token, isSyncing } = get();
    if (!token || isSyncing) return false;

    set({
      isSyncing: true,
      status: "loading",
      statusMessage: gt("status_searching_backup"),
    });

    try {
      let targetGistId = targetGistIdOverride || get().gistId;
      let gist: Record<string, unknown> | null = null;

      if (targetGistId) {
        const gistRes = await fetch(
          `https://api.github.com/gists/${targetGistId}`,
          { headers: githubHeaders(token) },
        );
        if (gistRes.ok) {
          gist = (await gistRes.json()) as Record<string, unknown>;
        } else if (gistRes.status === 404 && !targetGistIdOverride) {
          targetGistId = null;
          writeStorage(STORAGE_GIST_ID, null);
        } else {
          throw new Error(`Failed to fetch gist (${gistRes.status})`);
        }
      }

      if (!gist) {
        gist = await findMatchingGist(token);
        if (!gist) {
          throw new Error(gt("status_backup_not_found"));
        }
        targetGistId = String(gist.id || "");
        // Fetching single gist ensures complete files payload if needed
        const fullRes = await fetch(
          `https://api.github.com/gists/${targetGistId}`,
          { headers: githubHeaders(token) },
        );
        if (fullRes.ok) {
          gist = (await fullRes.json()) as Record<string, unknown>;
        }
      }

      const backup = await readGistBackupFile(gist, token);
      const counts = await applyBackupToLibrary(
        backup,
        options?.mode ?? "merge",
        (msg) => set({ statusMessage: msg }),
      );

      const resolvedId = String(gist.id || targetGistId || "");
      const resolvedUrl = String(gist.html_url || "");
      if (resolvedId) writeStorage(STORAGE_GIST_ID, resolvedId);

      const summary = gt("status_summary", {
        tracks: counts.tracksCount,
        playlists: counts.playlistsCount,
        albums: counts.albumsCount,
        artists: counts.artistsCount,
      });
      set({
        isSyncing: false,
        gistId: resolvedId || null,
        gistUrl: resolvedUrl || null,
        cloudSummary: summarizeBackup(
          resolvedId,
          resolvedUrl,
          backup,
          typeof gist.updated_at === "string" ? gist.updated_at : undefined,
        ),
        status: "success",
        statusMessage: gt("status_restored_success", { summary }),
      });
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : gt("status_unknown_error");
      set({
        isSyncing: false,
        status: "error",
        statusMessage: gt("status_restore_error", { error: msg }),
      });
      return false;
    }
  },

  exportBackupPayload: () => buildBackupPayload(),

  importBackupJson: async (rawContent: string, options?: RestoreOptions) => {
    if (get().isSyncing) return false;
    set({
      isSyncing: true,
      status: "loading",
      statusMessage: gt("status_reading_file"),
    });

    try {
      const parsed = JSON.parse(rawContent) as RefrainCloudBackup;
      if (!parsed || !Array.isArray(parsed.likedTracks)) {
        throw new Error(gt("status_invalid_backup_format"));
      }
      const counts = await applyBackupToLibrary(
        parsed,
        options?.mode ?? "merge",
        (msg) => set({ statusMessage: msg }),
      );
      const summary = gt("status_summary", {
        tracks: counts.tracksCount,
        playlists: counts.playlistsCount,
        albums: counts.albumsCount,
        artists: counts.artistsCount,
      });
      set({
        isSyncing: false,
        status: "success",
        statusMessage: gt("status_imported_from_file", { summary }),
      });
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : gt("status_read_file_failed");
      set({
        isSyncing: false,
        status: "error",
        statusMessage: gt("status_import_error", { error: msg }),
      });
      return false;
    }
  },
}));

export function initGitHubAutoSync() {
  if (typeof window === "undefined" || autoSyncInitialized) return;
  autoSyncInitialized = true;

  window.addEventListener("library:changed", () => {
    const state = useGitHubSyncStore.getState();
    if (!state.autoSync || !state.token) return;
    if (Date.now() < suppressAutoSyncUntil) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;

    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      autoSyncTimer = null;
      const latest = useGitHubSyncStore.getState();
      if (!latest.autoSync || !latest.token || latest.isSyncing) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false)
        return;
      void latest.backupToGitHub({ silent: true });
    }, AUTO_SYNC_DEBOUNCE_MS);
  });

  const initial = useGitHubSyncStore.getState();
  if (initial.user?.avatar_url) {
    void preloadCoverArt(initial.user.avatar_url);
  }
  if (
    initial.token &&
    (typeof navigator === "undefined" || navigator.onLine !== false)
  ) {
    void initial.verifyToken();
  }
}
