import { describe, it, expect } from "vitest";
import {
  isValidAlbum,
  AI_OR_TROLL_RE,
  COMPILATION_OR_MIX_RE,
  AFRICAN_SPAM_RE,
  GAMING_OR_MEME_RE,
} from "./useExploreCollections";

describe("Top Albums Filtering (isValidAlbum)", () => {
  it("strictly filters out AI-generated music and parody albums", () => {
    // Single Use Music (from user screenshot)
    expect(isValidAlbum("Sunlight Through The Sky", "Single Use Music")).toBe(
      false,
    );
    expect(AI_OR_TROLL_RE.test("Single Use Music")).toBe(true);

    // Heavenly Vocals / R. Kelly parody (from user screenshot)
    expect(
      isValidAlbum("R. Kelly 2026 - A Prisoner's Prayer", "Heavenly Vocals"),
    ).toBe(false);
    expect(AI_OR_TROLL_RE.test("R. Kelly 2026 - A Prisoner's Prayer")).toBe(
      true,
    );
    expect(AI_OR_TROLL_RE.test("Heavenly Vocals")).toBe(true);

    // Suno & Udio AI tracks
    expect(isValidAlbum("Neon Dreams (Suno AI)", "AI Music Producer")).toBe(
      false,
    );
    expect(isValidAlbum("Cyber Odyssey", "Udio Beats")).toBe(false);
  });

  it("strictly filters out compilations, best-of mixes, and podborki", () => {
    expect(isValidAlbum("The Best of 80s Rock", "Various Artists")).toBe(false);
    expect(isValidAlbum("Greatest Hits 2025", "Top Chart Hits")).toBe(false);
    expect(isValidAlbum("Top Hits Nonstop 2026", "DJ Megamix")).toBe(false);
    expect(isValidAlbum("Лучшие песни 2025 года (Подборка)", "Хиты")).toBe(
      false,
    );
    expect(isValidAlbum("Anthology Collection", "Various Artists")).toBe(false);
    expect(isValidAlbum("Full Album Mashup 2025", "Remix Channel")).toBe(false);
    expect(COMPILATION_OR_MIX_RE.test("Greatest Hits")).toBe(true);
    expect(COMPILATION_OR_MIX_RE.test("The Best Of")).toBe(true);
  });

  it("strictly filters out African regional music spam and afrobeats uploads", () => {
    expect(isValidAlbum("Afrobeats Party Mix 2025", "DJ Naija")).toBe(false);
    expect(isValidAlbum("Amapiano Sunset", "South African Vibes")).toBe(false);
    expect(isValidAlbum("Lagos Street Hits", "Nigeria All Stars")).toBe(false);
    expect(isValidAlbum("African Hits Vol. 4", "Bongo Flava Records")).toBe(
      false,
    );
    expect(isValidAlbum("Swahili Beats Express", "East Africa Sounds")).toBe(
      false,
    );
    expect(AFRICAN_SPAM_RE.test("Afrobeats 2025")).toBe(true);
    expect(AFRICAN_SPAM_RE.test("Amapiano")).toBe(true);
    expect(AFRICAN_SPAM_RE.test("Naija")).toBe(true);
  });

  it("strictly filters out FNF and gaming meme tracks", () => {
    expect(isValidAlbum("Friday Night Funkin' OST Vol 1", "Kawai Sprite")).toBe(
      false,
    );
    expect(isValidAlbum("Skibidi Toilet Beats", "Meme Sound")).toBe(false);
    expect(isValidAlbum("Garten of Banban Soundtrack", "Game Animation")).toBe(
      false,
    );
    expect(GAMING_OR_MEME_RE.test("fnf")).toBe(true);
  });

  it("accepts genuine studio albums by real artists", () => {
    expect(isValidAlbum("HIT ME HARD AND SOFT", "Billie Eilish")).toBe(true);
    expect(isValidAlbum("Short n' Sweet", "Sabrina Carpenter")).toBe(true);
    expect(isValidAlbum("CHROMAKOPIA", "Tyler, The Creator")).toBe(true);
    expect(isValidAlbum("GNX", "Kendrick Lamar")).toBe(true);
    expect(isValidAlbum("After Hours", "The Weeknd")).toBe(true);
    expect(isValidAlbum("The Troubles", "glaive, kurtains")).toBe(true);
    expect(isValidAlbum("BRAT", "Charli xcx")).toBe(true);
    expect(
      isValidAlbum("The Rise and Fall of a Midwest Princess", "Chappell Roan"),
    ).toBe(true);
  });
});
