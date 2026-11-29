import { describe, it, expect } from "vitest";
import type { ApiTrack, Track } from "@/shared/contracts";
import {
  buildDailyMixesFromRadios,
  interleaveByArtist,
  isDerivativeVariant,
  normalizeTrackTitle,
} from "./dailyMixBuilder";

function makeTrack(
  id: string,
  title: string,
  artist: string,
  durationMs = 180_000,
  coverUrl?: string,
): ApiTrack {
  return {
    id,
    title,
    artists: [{ id: `art_${artist}`, name: artist }],
    durationMs,
    ...(coverUrl ? { cover: { url: coverUrl, width: 300, height: 300 } } : {}),
  };
}

describe("dailyMixBuilder", () => {
  it("normalizes titles and detects derivative variants", () => {
    expect(normalizeTrackTitle("Addiction (Slowed + Reverb)")).toBe(
      "addiction",
    );
    expect(normalizeTrackTitle("Fever [Official Audio] (feat. X)")).toBe(
      "fever",
    );
    expect(isDerivativeVariant("Addiction (Slowed)")).toBe(true);
    expect(isDerivativeVariant("Song - Sped Up")).toBe(true);
    expect(isDerivativeVariant("Addiction")).toBe(false);
  });

  it("interleaves tracks so the same artist does not repeat back-to-back", () => {
    const seed = makeTrack("s1", "Seed", "Alpha");
    const rest = [
      makeTrack("a2", "A2", "Alpha"),
      makeTrack("b1", "B1", "Beta"),
      makeTrack("b2", "B2", "Beta"),
      makeTrack("c1", "C1", "Gamma"),
    ];

    const ordered = interleaveByArtist(seed, rest);
    expect(ordered[0]?.id).toBe("s1");
    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i]?.artists[0]?.name).not.toBe(
        ordered[i - 1]?.artists[0]?.name,
      );
    }
  });

  it("filters variants/short clips, caps single-artist dominance, and avoids duplicates across mixes", () => {
    const seed1 = makeTrack(
      "seed-1",
      "Main Track",
      "ArtistOne",
      180_000,
      "https://example.com/shared.jpg",
    );
    const seed2 = makeTrack(
      "seed-2",
      "Second Vibe",
      "ArtistFour",
      190_000,
      "https://example.com/shared.jpg",
    );

    const radio1: Track[] = [
      makeTrack("v1", "Main Track (Slowed)", "ArtistOne", 220_000),
      makeTrack("short", "Intro Skit", "ArtistTwo", 18_000),
      makeTrack("dup-a", "Main Track", "ArtistOne", 180_000),
      makeTrack("a1", "One Song 2", "ArtistOne", 160_000),
      makeTrack("a2", "One Song 3", "ArtistOne", 160_000),
      makeTrack("a3", "One Song 4", "ArtistOne", 160_000),
      makeTrack(
        "r1",
        "Discovery 1",
        "ArtistTwo",
        175_000,
        "https://example.com/c1.jpg",
      ),
      makeTrack(
        "r2",
        "Discovery 2",
        "ArtistThree",
        185_000,
        "https://example.com/c2.jpg",
      ),
      makeTrack("r3", "Discovery 3", "ArtistTwo", 195_000),
      makeTrack("shared-hit", "Shared Hit", "ArtistFive", 200_000),
    ];

    const radio2: Track[] = [
      makeTrack("shared-hit", "Shared Hit", "ArtistFive", 200_000),
      makeTrack(
        "r4",
        "Unique Two 1",
        "ArtistSix",
        170_000,
        "https://example.com/c3.jpg",
      ),
      makeTrack("r5", "Unique Two 2", "ArtistSeven", 170_000),
      makeTrack("r6", "Unique Two 3", "ArtistEight", 175_000),
    ];

    const libraryBonus = [
      makeTrack("lib-b", "Liked Deep Cut", "ArtistTwo", 180_000),
    ];

    const mixes = buildDailyMixesFromRadios(
      [
        { seed: seed1, radioTracks: radio1 },
        { seed: seed2, radioTracks: radio2 },
      ],
      libraryBonus,
      8,
    );

    expect(mixes).toHaveLength(2);
    const mix1Ids = mixes[0]!.tracks.map((t) => t.id);
    const mix2Ids = mixes[1]!.tracks.map((t) => t.id);

    expect(mix1Ids).not.toContain("v1");
    expect(mix1Ids).not.toContain("short");
    expect(mix1Ids).toContain("lib-b");
    expect(mix1Ids).toContain("shared-hit");
    expect(mix2Ids).not.toContain("shared-hit");
    expect(mixes[0]!.cover?.url).not.toBe(mixes[1]!.cover?.url);
  });

  it("caps generated daily mixes at 4 by default even when more seeds are provided", () => {
    const inputs = Array.from({ length: 6 }, (_, i) => ({
      seed: makeTrack(`s-${i + 1}`, `Seed ${i + 1}`, `Artist ${i + 1}`),
      radioTracks: [
        makeTrack(`r-${i + 1}-a`, `Discovery ${i + 1}A`, `Guest ${i + 1}A`),
        makeTrack(`r-${i + 1}-b`, `Discovery ${i + 1}B`, `Guest ${i + 1}B`),
      ],
    }));

    const mixes = buildDailyMixesFromRadios(inputs);
    expect(mixes).toHaveLength(4);
    expect(mixes.map((m) => m.title)).toEqual([
      "Daily Mix 1",
      "Daily Mix 2",
      "Daily Mix 3",
      "Daily Mix 4",
    ]);
  });

  it("prioritizes verified high-affinity tracks over tail filler, AI spam, and unknown artists", () => {
    const seed = {
      ...makeTrack(
        "seed-1",
        "Poster Boy",
        "2hollis",
        140_000,
        "https://example.com/s.jpg",
      ),
      artists: [{ id: "UCseed1", name: "2hollis" }],
      album: { id: "MPREs1", title: "2" },
    };

    const radioTracks: Track[] = [
      // Spam / unknown / AI slop tracks
      makeTrack("junk-unknown", "Mystery Upload", "Unknown Artist", 180_000),
      makeTrack(
        "junk-ai",
        "Midnight Drive (Suno AI Cover)",
        "Bot",
        180_000,
        "https://example.com/j1.jpg",
      ),
      // Tail low-affinity track at position #18 without album/library overlap
      ...Array.from({ length: 16 }, (_, i) => ({
        ...makeTrack(
          `good-${i}`,
          `Scene Track ${i}`,
          `Peer ${i}`,
          150_000,
          `https://example.com/g${i}.jpg`,
        ),
        artists: [{ id: `UCpeer${i}`, name: `Peer ${i}` }],
        album: { id: `MPRE${i}`, title: `Album ${i}` },
      })),
      {
        ...makeTrack(
          "tail-slop",
          "Critical Mass",
          "Random Slop",
          233_000,
          "https://example.com/slop.jpg",
        ),
        artists: [{ id: "UCrandom", name: "Random Slop" }],
      },
    ];

    const mixes = buildDailyMixesFromRadios([{ seed, radioTracks }], [], 10, 4);
    expect(mixes).toHaveLength(1);
    const ids = mixes[0]!.tracks.map((t) => t.id);
    expect(ids).not.toContain("junk-unknown");
    expect(ids).not.toContain("junk-ai");
    expect(ids).not.toContain("tail-slop");
    expect(ids).toHaveLength(10);
  });
});
