import { describe, it, expect, beforeEach } from "vitest";
import { localLibrary } from "./localLibrary";

describe("localLibrary", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("filters out and purges legacy synthetic artists starting with artist_", () => {
    const rawArtists = [
      {
        id: "artist_onda%20andar",
        name: "ONDA ANDAR",
        imageUrl: "track-cover.jpg",
      },
      { id: "UC12345", name: "Real Artist", imageUrl: "artist-avatar.jpg" },
    ];
    localStorage.setItem(
      "refrain_saved_collection_artists",
      JSON.stringify(rawArtists),
    );

    const result = localLibrary.listSavedCollections("artists");
    expect(result.items).toHaveLength(1);
    expect((result.items[0] as any).id).toBe("UC12345");

    // LocalStorage must be cleaned up in place
    const updated = JSON.parse(
      localStorage.getItem("refrain_saved_collection_artists") || "[]",
    );
    expect(updated).toHaveLength(1);
    expect(updated[0].id).toBe("UC12345");
  });

  it("synthesizes up to 4 daily mixes from liked tracks across multiple artists", () => {
    const likes = [
      {
        id: "1",
        title: "Track 1",
        artists: "Artist A",
        coverUrl: "https://example.com/1.jpg",
        durationMs: 120000,
      },
      {
        id: "2",
        title: "Track 2",
        artists: "Artist B",
        coverUrl: "https://example.com/2.jpg",
        durationMs: 130000,
      },
      {
        id: "3",
        title: "Track 3",
        artists: "Artist C",
        coverUrl: "https://example.com/3.jpg",
        durationMs: 140000,
      },
      {
        id: "4",
        title: "Track 4",
        artists: "Artist D",
        coverUrl: "https://example.com/4.jpg",
        durationMs: 150000,
      },
      {
        id: "5",
        title: "Track 5",
        artists: "Artist E",
        coverUrl: "https://example.com/5.jpg",
        durationMs: 160000,
      },
      {
        id: "6",
        title: "Track 6",
        artists: "Artist F",
        coverUrl: "https://example.com/6.jpg",
        durationMs: 170000,
      },
    ];
    localStorage.setItem("refrain_local_likes", JSON.stringify(likes));

    const res = localLibrary.synthesizeDailyMixes();
    expect(res.items.length).toBe(4);
    expect(res.items.map((m) => m.title)).toEqual([
      "Daily Mix 1",
      "Daily Mix 2",
      "Daily Mix 3",
      "Daily Mix 4",
    ]);
    expect(res.items[0]?.tracks.length).toBe(6);
  });
});
