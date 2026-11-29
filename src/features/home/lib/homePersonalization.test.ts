import { describe, it, expect, beforeEach, vi } from "vitest";
import { api } from "@/shared/api";
import {
  discoverUserTasteGraph,
  getUserFavoriteArtistRefs,
  getUserSeedTracks,
} from "./homePersonalization";

describe("homePersonalization", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("weights saved artists ahead of liked tracks and preserves verified artist IDs", async () => {
    localStorage.setItem(
      "refrain_saved_collection_artists",
      JSON.stringify([
        { id: "UCartistA", name: "glaive", imageUrl: "cover.jpg" },
      ]),
    );
    localStorage.setItem(
      "refrain_local_likes",
      JSON.stringify([
        {
          id: "trk1",
          title: "poster boy",
          artists: "2hollis",
          artistList: [{ id: "UC2hollis", name: "2hollis" }],
          coverUrl: "https://example.com/1.jpg",
          durationMs: 130_000,
        },
        {
          id: "trk2",
          title: "bad",
          artists: "Unknown Artist",
          coverUrl: "https://example.com/2.jpg",
          durationMs: 130_000,
        },
      ]),
    );

    const refs = await getUserFavoriteArtistRefs();
    expect(refs.map((r) => r.name)).toEqual(["glaive", "2hollis"]);
    expect(refs[0]?.id).toBe("UCartistA");
    expect(refs[1]?.id).toBe("UC2hollis");
  });

  it("prefers clean original tracks over derivative edits when picking radio seeds", async () => {
    localStorage.setItem(
      "refrain_local_likes",
      JSON.stringify([
        {
          id: "v1",
          title: "Addiction (Slowed)",
          artists: "LONOWN",
          coverUrl: "https://example.com/s.jpg",
          durationMs: 210_000,
        },
        {
          id: "orig1",
          title: "Addiction",
          artists: "LONOWN",
          coverUrl: "https://example.com/o.jpg",
          durationMs: 180_000,
        },
      ]),
    );

    const seeds = await getUserSeedTracks();
    expect(seeds[0]?.id).toBe("orig1");
    expect(seeds[1]?.id).toBe("v1");
  });

  it("discovers taste-aligned tracks, related artists, and albums while filtering junk", async () => {
    localStorage.setItem(
      "refrain_local_likes",
      JSON.stringify([
        {
          id: "seed-a",
          title: "astrid",
          artists: "glaive",
          artistList: [{ id: "UCglaive", name: "glaive" }],
          coverUrl: "https://example.com/a.jpg",
          durationMs: 150_000,
        },
        {
          id: "seed-b",
          title: "jeans",
          artists: "2hollis",
          artistList: [{ id: "UC2hollis", name: "2hollis" }],
          coverUrl: "https://example.com/b.jpg",
          durationMs: 160_000,
        },
      ]),
    );

    vi.spyOn(api, "getArtist").mockResolvedValue({
      type: "artist",
      id: "UCericdoa",
      name: "ericdoa",
      verified: true,
      monthlyListeners: "350K",
      tracks: [],
      albums: [{ id: "MPREshared", title: "DOA", year: 2024 }],
      singles: [],
    });

    vi.spyOn(api, "getRadio").mockImplementation(async (id: string) => ({
      items: [
        {
          id: `rel-${id}-1`,
          title: "Shared Scene Cut",
          artists: [{ id: "UCericdoa", name: "ericdoa" }],
          album: { id: "MPREshared", title: "DOA" },
          durationMs: 145_000,
          cover: {
            url: "https://example.com/eric.jpg",
            width: 300,
            height: 300,
          },
        },
        {
          id: `junk-${id}`,
          title: "Midnight AI (Suno Cover)",
          artists: [{ id: "UCbot", name: "Suno Bot" }],
          durationMs: 180_000,
          cover: {
            url: "https://example.com/bot.jpg",
            width: 300,
            height: 300,
          },
        },
      ],
    }));

    const graph = await discoverUserTasteGraph();
    expect(graph.radioTracks.some((t) => t.title === "Shared Scene Cut")).toBe(
      true,
    );
    expect(graph.radioTracks.some((t) => t.title.includes("Suno"))).toBe(false);
    expect(graph.relatedArtists[0]?.name).toBe("ericdoa");
    expect(graph.discoveredAlbums[0]?.id).toBe("MPREshared");
  });
});
