import { describe, it, expect } from "vitest";
import {
  FNF_AND_MEME_RE,
  AI_OR_TROLL_RE,
  AFRICAN_SPAM_RE,
} from "./useListeningNow";

describe("Listening Now Filter (useListeningNow)", () => {
  it("filters out FNF (Friday Night Funkin') tracks", () => {
    expect(FNF_AND_MEME_RE.test("Friday Night Funkin' - Senpai")).toBe(true);
    expect(FNF_AND_MEME_RE.test("FNF vs Whitty")).toBe(true);
    expect(FNF_AND_MEME_RE.test("Blueballed (FNF Dave and Bambi)")).toBe(true);
    expect(FNF_AND_MEME_RE.test("Zamination FNF Song")).toBe(true);
    expect(FNF_AND_MEME_RE.test("Skibidi Toilet Invasion")).toBe(true);
  });

  it("filters out AI generated songs", () => {
    expect(AI_OR_TROLL_RE.test("Single Use Music - Echoes")).toBe(true);
    expect(AI_OR_TROLL_RE.test("Heavenly Vocals")).toBe(true);
    expect(AI_OR_TROLL_RE.test("Suno AI generated")).toBe(true);
    expect(AI_OR_TROLL_RE.test("Udio Music")).toBe(true);
  });

  it("filters out African spam", () => {
    expect(AFRICAN_SPAM_RE.test("Afrobeats Party")).toBe(true);
    expect(AFRICAN_SPAM_RE.test("Naija Vibes 2025")).toBe(true);
    expect(AFRICAN_SPAM_RE.test("Amapiano Sunset")).toBe(true);
  });

  it("passes normal songs", () => {
    expect(FNF_AND_MEME_RE.test("Birds of a Feather")).toBe(false);
    expect(FNF_AND_MEME_RE.test("Espresso")).toBe(false);
    expect(FNF_AND_MEME_RE.test("Not Like Us")).toBe(false);
    expect(FNF_AND_MEME_RE.test("Timeless")).toBe(false);
    expect(FNF_AND_MEME_RE.test("Die With A Smile")).toBe(false);
  });
});
