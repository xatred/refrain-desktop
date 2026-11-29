import { describe, it, expect, beforeEach } from "vitest";
import type { ArtistDetails } from "@/shared/contracts";
import {
  clearAiArtistCache,
  findSuspectAiArtistIds,
  isAiOrSlopMetadata,
  isSuspectAiArtist,
} from "./aiMusicFilter";

function makeArtist(overrides: Partial<ArtistDetails>): ArtistDetails {
  return {
    type: "artist",
    id: "UCtest",
    name: "Test Artist",
    verified: false,
    tracks: [],
    albums: [],
    singles: [],
    ...overrides,
  };
}

describe("aiMusicFilter", () => {
  beforeEach(() => {
    clearAiArtistCache();
  });

  it("detects explicit AI tools and slop labels in metadata", () => {
    expect(isAiOrSlopMetadata("Neon Pulse (Suno AI)", "Creator")).toBe(true);
    expect(isAiOrSlopMetadata("Midnight Echoes", "Udio Beats")).toBe(true);
    expect(isAiOrSlopMetadata("Нейропесня про дождь", "ИИ Музыка")).toBe(true);
    expect(isAiOrSlopMetadata("Chill Track", "Single Use Music")).toBe(true);
    expect(isAiOrSlopMetadata("Type Beat Free For Profit", "Producer")).toBe(
      true,
    );
    expect(isAiOrSlopMetadata("poster boy", "2hollis")).toBe(false);
    expect(isAiOrSlopMetadata("astrid", "glaive")).toBe(false);
  });

  it("flags brand-new albumless single-farm and self-declared AI artists", () => {
    const slopFarm = makeArtist({
      id: "UCslop1",
      name: "Dana Vox",
      monthlyListeners: "1.2K",
      followers: 80,
      albums: [],
      singles: [
        { id: "s1", title: "Critical Mass", year: 2026, releaseType: "single" },
      ],
    });
    expect(isSuspectAiArtist(slopFarm)).toBe(true);

    const declaredAi = makeArtist({
      id: "UCai2",
      name: "Synthetic Dreams",
      bio: "Experimental tracks created with Suno AI and Udio",
      verified: true,
      monthlyListeners: "90K",
    });
    expect(isSuspectAiArtist(declaredAi)).toBe(true);

    const singleSpam = makeArtist({
      id: "UCspam3",
      name: "Vibe Factory",
      monthlyListeners: "25K",
      albums: [],
      singles: Array.from({ length: 8 }, (_, i) => ({
        id: `sp-${i}`,
        title: `Track ${i}`,
        year: 2025,
        releaseType: "single" as const,
      })),
    });
    expect(isSuspectAiArtist(singleSpam)).toBe(true);
  });

  it("allows legitimate artists and trusted library artists", () => {
    const established = makeArtist({
      id: "UCreal1",
      name: "2hollis",
      verified: true,
      monthlyListeners: "1.8M",
      albums: [{ id: "a1", title: "2", year: 2024 }],
    });
    expect(isSuspectAiArtist(established)).toBe(false);

    const trustedUnderground = makeArtist({
      id: "UCunder1",
      name: "Niche Friend",
      monthlyListeners: "800",
      followers: 120,
    });
    expect(
      isSuspectAiArtist(trustedUnderground, new Set(["niche friend"])),
    ).toBe(false);
  });

  it("batches and caches artist checks via findSuspectAiArtistIds", async () => {
    const flagged = await findSuspectAiArtistIds(
      ["UCgood", "UCbad", "UCgood"],
      async (id) =>
        id === "UCbad"
          ? makeArtist({
              id: "UCbad",
              name: "Slop",
              monthlyListeners: "400",
              followers: 15,
            })
          : makeArtist({
              id: "UCgood",
              name: "Real Band",
              verified: true,
              monthlyListeners: "120K",
              albums: [{ id: "alb1", title: "LP", year: 2023 }],
            }),
    );

    expect(flagged.has("UCbad")).toBe(true);
    expect(flagged.has("UCgood")).toBe(false);
  });
});
