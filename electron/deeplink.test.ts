import { describe, expect, it } from "vitest";
import { findDeeplinkArg, parseDeeplink } from "./deeplink";

describe("parseDeeplink", () => {
  it("accepts real share targets", () => {
    expect(
      parseDeeplink("refrain://artist?id=UCGtGpOIGHfRu1KYL9pi-mNQ"),
    ).toEqual({
      type: "artist",
      id: "UCGtGpOIGHfRu1KYL9pi-mNQ",
    });
    expect(parseDeeplink("refrain://album?id=MPREb_xCxkOKReFZv")).toEqual({
      type: "album",
      id: "MPREb_xCxkOKReFZv",
    });
    expect(
      parseDeeplink(
        "refrain://playlist?id=VLPLD8jNKEyHYB2DHh5vXSI4USLFo29vzUYl",
      ),
    ).toEqual({ type: "playlist", id: "VLPLD8jNKEyHYB2DHh5vXSI4USLFo29vzUYl" });
    expect(parseDeeplink("refrain://track?id=RGdkabupfPI")).toEqual({
      type: "track",
      id: "RGdkabupfPI",
    });
  });

  it("accepts artist names used when a track has no channel id", () => {
    expect(parseDeeplink("refrain://artist?id=LATIN%20MAFIA")).toEqual({
      type: "artist",
      id: "LATIN MAFIA",
    });
  });

  it("rejects smuggled urls", () => {
    expect(parseDeeplink("https://evil.com")).toBeNull();
    expect(parseDeeplink("javascript:alert(1)")).toBeNull();
    expect(parseDeeplink("refrain://artist?id=LATIN%20MAFIA%0A")).toBeNull();
    expect(
      parseDeeplink("refrain://artist?id=UCaaaaaaaaaaaaaaaaaaaaaa&x=1&y=2"),
    ).toEqual({
      type: "artist",
      id: "UCaaaaaaaaaaaaaaaaaaaaaa",
    });
    expect(
      parseDeeplink(
        "refrain://artist?id=UCaaaaaaaaaaaaaaaaaaaaaa&id=UCbbbbbbbbbbbbbbbbbbbbbb",
      ),
    ).toBeNull();
    expect(parseDeeplink("refrain://artist")).toBeNull();
    expect(parseDeeplink("refrain://evil?id=RGdkabupfPI")).toBeNull();
    expect(parseDeeplink("refrain://track?id=RGdkabupfPIextra")).toBeNull();
    expect(
      parseDeeplink("refrain://artist?id=ABaaaaaaaaaaaaaaaaaaaaaa"),
    ).toBeNull();
    expect(
      parseDeeplink("refrain://artist?id=UCaaa/../../../../etc"),
    ).toBeNull();
    expect(parseDeeplink("not a url")).toBeNull();
  });

  it("finds the deeplink arg anywhere in argv", () => {
    expect(
      findDeeplinkArg(["/usr/bin/refrain", "refrain://track?id=RGdkabupfPI"]),
    ).toBe("refrain://track?id=RGdkabupfPI");
    expect(
      findDeeplinkArg(["/usr/bin/refrain", "--no-sandbox"]),
    ).toBeUndefined();
  });
});
