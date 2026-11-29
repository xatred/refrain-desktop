import { describe, it, expect, vi, beforeEach } from "vitest";
import { useGitHubSyncStore } from "./githubSyncStore";
import { localLibrary } from "@/shared/api/localLibrary";
import { clientCatalog } from "@/shared/api/clientCatalog";
import * as likedTracksMod from "@/features/library/hooks/useLikedTracks";
import { usePlayerStore } from "@/features/player/store/playerStore";

vi.mock("@/shared/api/clientCatalog", () => ({
  clientCatalog: {
    resolveSnapshot: vi.fn(),
  },
}));

describe("githubSyncStore", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    localStorage.clear();
    usePlayerStore.setState({ eqCustomPresets: [] });
    useGitHubSyncStore.setState({
      token: "test_token",
      user: null,
      hasGistScope: null,
      autoSync: false,
      status: "idle",
      statusMessage: "",
      isValidating: false,
      isCheckingCloud: false,
      isSyncing: false,
      gistId: null,
      gistUrl: null,
      cloudSummary: null,
      lastBackupAt: null,
    });
  });

  it("backupToGitHub does NOT create fake artists or albums from liked tracks", async () => {
    const mockLikes = [
      {
        id: "t1",
        title: "Track One",
        artists: "Artist One",
        coverUrl: "http://cover/1.jpg",
        album: { id: "alb1", title: "Album One" },
      },
    ];
    vi.spyOn(likedTracksMod, "readLocalLikes").mockReturnValue(
      mockLikes as any,
    );
    // Explicit saved albums and artists are EMPTY
    vi.spyOn(localLibrary, "listSavedCollections").mockReturnValue({
      items: [],
    } as any);
    vi.spyOn(localLibrary, "listPlaylists").mockReturnValue([]);

    let sentPayload: any = null;
    global.fetch = vi
      .fn()
      .mockImplementation(async (url: string, init?: any) => {
        if (url.includes("/gists")) {
          if (init?.method === "POST") {
            sentPayload = JSON.parse(init.body);
            return {
              ok: true,
              json: async () => ({
                id: "new_gist",
                html_url: "http://gist/new",
              }),
            };
          }
          return {
            ok: true,
            json: async () => [],
          };
        }
        return { ok: true, json: async () => ({}) };
      });

    const success = await useGitHubSyncStore.getState().backupToGitHub();
    expect(success).toBe(true);
    expect(sentPayload).toBeTruthy();

    const backupContent = JSON.parse(
      sentPayload.files["refrain-backup.json"].content,
    );
    // Liked tracks should be backed up
    expect(backupContent.likedTracks).toHaveLength(1);
    expect(backupContent.likedTracks[0].id).toBe("t1");

    // But artists and albums MUST NOT be populated with fake data from liked tracks!
    expect(backupContent.artists).toHaveLength(0);
    expect(backupContent.albums).toHaveLength(0);
  });

  it("restoreFromGitHub resolves missing covers and ignores legacy synthetic artists", async () => {
    const backupData = {
      refrainVersion: "1.0",
      exportedAt: new Date().toISOString(),
      tracksCount: 1,
      likedTracks: [
        {
          id: "t_missing_cover",
          title: "type london",
          artists: "ONDA ANDAR",
          coverUrl: "", // missing cover!
        },
      ],
      playlists: [],
      albums: [],
      artists: [
        { id: "artist_onda%20andar", name: "ONDA ANDAR", imageUrl: "fake" }, // legacy synthetic
        { id: "UC_real_artist", name: "Real Artist", imageUrl: "real.jpg" }, // real artist
      ],
    };

    vi.mocked(clientCatalog.resolveSnapshot).mockResolvedValue({
      id: "t_missing_cover",
      title: "type london",
      artists: "ONDA ANDAR",
      cover: { url: "http://resolved/cover.jpg" },
      durationMs: 180000,
    } as any);

    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes("/gists/existing_gist")) {
        return {
          ok: true,
          json: async () => ({
            id: "existing_gist",
            html_url: "http://gist/existing",
            files: {
              "refrain-backup.json": {
                content: JSON.stringify(backupData),
              },
            },
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });

    const saveColSpy = vi.spyOn(localLibrary, "saveCollection");

    const success = await useGitHubSyncStore
      .getState()
      .restoreFromGitHub("existing_gist");
    expect(success).toBe(true);

    // Verified that clientCatalog.resolveSnapshot was called for the track with missing cover
    expect(clientCatalog.resolveSnapshot).toHaveBeenCalledWith(
      "t_missing_cover",
    );

    // Verified that legacy synthetic artist "artist_onda%20andar" was NOT saved to collections
    expect(saveColSpy).not.toHaveBeenCalledWith(
      "artists",
      "artist_onda%20andar",
      expect.anything(),
    );

    // Verified that only the real artist was saved
    expect(saveColSpy).toHaveBeenCalledWith(
      "artists",
      "UC_real_artist",
      expect.anything(),
    );
  });

  it("verifyToken rejects classic PAT without gist scope", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ "x-oauth-scopes": "repo, read:user" }),
      json: async () => ({
        login: "octocat",
        avatar_url: "",
        html_url: "",
        public_gists: 0,
      }),
    });

    const ok = await useGitHubSyncStore.getState().verifyToken("ghp_noscope");
    expect(ok).toBe(false);
    expect(useGitHubSyncStore.getState().hasGistScope).toBe(false);
    expect(useGitHubSyncStore.getState().status).toBe("error");
  });

  it("backupToGitHub recovers cleanly when cached gist returns 404", async () => {
    useGitHubSyncStore.setState({ gistId: "deleted_gist_id" });
    vi.spyOn(likedTracksMod, "readLocalLikes").mockReturnValue([
      { id: "t1", title: "Track", artists: "Artist" } as any,
    ]);
    vi.spyOn(localLibrary, "listSavedCollections").mockReturnValue({
      items: [],
    } as any);
    vi.spyOn(localLibrary, "listPlaylists").mockReturnValue([]);

    let createdNewGist = false;
    global.fetch = vi
      .fn()
      .mockImplementation(async (url: string, init?: any) => {
        if (
          url.endsWith("/gists/deleted_gist_id") &&
          init?.method === "PATCH"
        ) {
          return { ok: false, status: 404 };
        }
        if (url.includes("/gists?per_page=100")) {
          return { ok: true, json: async () => [] };
        }
        if (url.endsWith("/gists") && init?.method === "POST") {
          createdNewGist = true;
          return {
            ok: true,
            json: async () => ({
              id: "recovered_gist",
              html_url: "http://gist/recovered",
            }),
          };
        }
        return { ok: true, json: async () => ({}) };
      });

    const ok = await useGitHubSyncStore.getState().backupToGitHub();
    expect(ok).toBe(true);
    expect(createdNewGist).toBe(true);
    expect(useGitHubSyncStore.getState().gistId).toBe("recovered_gist");
  });

  it("backupToGitHub blocks overwriting non-empty cloud backup when local library is empty unless forced", async () => {
    vi.spyOn(likedTracksMod, "readLocalLikes").mockReturnValue([]);
    vi.spyOn(localLibrary, "listSavedCollections").mockReturnValue({
      items: [],
    } as any);
    vi.spyOn(localLibrary, "listPlaylists").mockReturnValue([]);
    useGitHubSyncStore.setState({
      cloudSummary: {
        gistId: "g1",
        gistUrl: "http://gist/g1",
        updatedAt: new Date().toISOString(),
        tracksCount: 12,
        playlistsCount: 1,
        albumsCount: 0,
        artistsCount: 0,
        eqPresetsCount: 0,
      },
    });

    const blocked = await useGitHubSyncStore.getState().backupToGitHub();
    expect(blocked).toBe(false);
    expect(useGitHubSyncStore.getState().status).toBe("error");
  });

  it("restoreFromGitHub reads truncated gist via raw_url, persists gistId/Url, and restores eqCustomPresets", async () => {
    const fullBackup = {
      refrainVersion: "1.1",
      exportedAt: "2026-11-25T10:00:00.000Z",
      tracksCount: 1,
      likedTracks: [
        {
          id: "t1",
          title: "Song",
          artists: "Artist",
          coverUrl: "http://c.jpg",
        },
      ],
      playlists: [],
      eqCustomPresets: [
        {
          id: "eq1",
          name: "Warm Studio",
          gains: [2, 1, 0, 0, -1, 0, 1, 2, 1, 0],
        },
      ],
    };

    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes("/gists/trunc_gist")) {
        return {
          ok: true,
          json: async () => ({
            id: "trunc_gist",
            html_url: "http://gist/trunc_gist",
            files: {
              "refrain-backup.json": {
                content: "{truncated...",
                truncated: true,
                raw_url: "https://gist.githubusercontent.com/raw/full.json",
              },
            },
          }),
        };
      }
      if (url === "https://gist.githubusercontent.com/raw/full.json") {
        return {
          ok: true,
          text: async () => JSON.stringify(fullBackup),
        };
      }
      return { ok: true, json: async () => ({}) };
    });

    const ok = await useGitHubSyncStore
      .getState()
      .restoreFromGitHub("trunc_gist");
    expect(ok).toBe(true);
    expect(useGitHubSyncStore.getState().gistId).toBe("trunc_gist");
    expect(useGitHubSyncStore.getState().gistUrl).toBe(
      "http://gist/trunc_gist",
    );
    expect(usePlayerStore.getState().eqCustomPresets).toHaveLength(1);
    expect(usePlayerStore.getState().eqCustomPresets[0].name).toBe(
      "Warm Studio",
    );
  });

  it("importBackupJson replaces likes when mode is replace", async () => {
    vi.spyOn(likedTracksMod, "readLocalLikes").mockReturnValue([
      { id: "old_track", title: "Old", artists: "Old Artist" } as any,
    ]);
    const writeSpy = vi.spyOn(likedTracksMod, "writeLocalLikes");

    const ok = await useGitHubSyncStore.getState().importBackupJson(
      JSON.stringify({
        refrainVersion: "1.1",
        exportedAt: new Date().toISOString(),
        tracksCount: 1,
        likedTracks: [
          {
            id: "new_track",
            title: "New",
            artists: "New Artist",
            coverUrl: "http://c.jpg",
          },
        ],
        playlists: [],
      }),
      { mode: "replace" },
    );

    expect(ok).toBe(true);
    expect(writeSpy).toHaveBeenCalledWith([
      expect.objectContaining({ id: "new_track" }),
    ]);
  });

  it("verifyToken optimizes and persists GitHub user avatar_url and disconnect clears it", async () => {
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith("/user")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "x-oauth-scopes": "gist" }),
          json: async () => ({
            login: "octocat",
            name: "The Octocat",
            avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
            html_url: "https://github.com/octocat",
            public_gists: 2,
          }),
        };
      }
      return { ok: true, status: 200, json: async () => [] };
    });

    const ok = await useGitHubSyncStore.getState().verifyToken("ghp_valid");
    expect(ok).toBe(true);
    expect(useGitHubSyncStore.getState().user?.avatar_url).toBe(
      "https://avatars.githubusercontent.com/u/583231?v=4&s=128",
    );

    const cachedRaw = localStorage.getItem("refrain_github_user");
    expect(cachedRaw).toContain(
      "https://avatars.githubusercontent.com/u/583231?v=4&s=128",
    );

    useGitHubSyncStore.getState().disconnect();
    expect(localStorage.getItem("refrain_github_user")).toBeNull();
    expect(useGitHubSyncStore.getState().user).toBeNull();
  });

  it("restoreFromGitHub immediately updates likedTracks cache, playlists with tracks, albums, and artists without restart", async () => {
    const backup = {
      refrainVersion: "1.1",
      exportedAt: new Date().toISOString(),
      tracksCount: 1,
      likedTracks: [
        {
          id: "liked-1",
          title: "Immediate Track",
          artists: "Immediate Artist",
          coverUrl: "http://c.jpg",
          durationMs: 210000,
        },
      ],
      playlists: [
        {
          id: "pl-cloud",
          title: "Cloud Mix",
          trackIds: ["pl-track-1"],
          tracks: [
            {
              id: "pl-track-1",
              title: "Playlist Song",
              artists: "Playlist Artist",
              coverUrl: "http://p.jpg",
              durationMs: 180000,
            },
          ],
        },
      ],
      albums: [
        {
          id: "alb-1",
          title: "Saved Album",
          artists: "Album Artist",
          coverUrl: "http://alb.jpg",
        },
      ],
      artists: [
        {
          id: "UC_art_1",
          name: "Saved Artist",
          imageUrl: "http://art.jpg",
        },
      ],
    };

    const events: string[] = [];
    const onChanged = () => events.push("library:changed");
    window.addEventListener("library:changed", onChanged);

    try {
      const ok = await useGitHubSyncStore
        .getState()
        .importBackupJson(JSON.stringify(backup), { mode: "replace" });
      expect(ok).toBe(true);

      // Single batched event fired after all items are written
      expect(events).toEqual(["library:changed"]);

      // Liked tracks live cache reflects restored track immediately
      const liveLikes = likedTracksMod.likedTracksSnapshot().tracks;
      expect(liveLikes.map((t) => t.id)).toEqual(["liked-1"]);

      // Playlist AND its tracks exist in localLibrary
      const playlists = localLibrary.listPlaylists();
      expect(playlists).toHaveLength(1);
      expect(playlists[0].title).toBe("Cloud Mix");
      const fullPl = localLibrary.getPlaylist(playlists[0].id);
      expect(fullPl?.items.map((it) => it.track.id)).toEqual(["pl-track-1"]);

      // Saved albums and artists are populated
      expect(localLibrary.listSavedCollections("albums").items).toHaveLength(1);
      expect(localLibrary.listSavedCollections("artists").items).toHaveLength(
        1,
      );
    } finally {
      window.removeEventListener("library:changed", onChanged);
    }
  });

  it("formats statusMessage according to the active locale (English vs Russian)", async () => {
    const backup = {
      refrainVersion: "1.1",
      exportedAt: "2026-11-29T10:00:00.000Z",
      tracksCount: 1,
      likedTracks: [
        { id: "t1", title: "Track", artists: "Artist", coverUrl: "" },
      ],
      playlists: [],
    };

    localStorage.setItem("refrain_locale", "en");
    await useGitHubSyncStore
      .getState()
      .importBackupJson(JSON.stringify(backup));
    expect(useGitHubSyncStore.getState().statusMessage).toMatch(
      /^Imported from file: 1 tracks, 0 playlists/,
    );

    localStorage.setItem("refrain_locale", "ru");
    await useGitHubSyncStore
      .getState()
      .importBackupJson(JSON.stringify(backup));
    expect(useGitHubSyncStore.getState().statusMessage).toMatch(
      /^Импортировано из файла: 1 треков, 0 плейлистов/,
    );
  });
});
