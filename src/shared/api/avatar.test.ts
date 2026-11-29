import { describe, it, expect } from "vitest";
import { toAccountAvatarUrl, toMaxQualityAvatarUrl } from "./api";

describe("toMaxQualityAvatarUrl", () => {
  it("returns empty string for empty input", () => {
    expect(toMaxQualityAvatarUrl(undefined)).toBe("");
    expect(toMaxQualityAvatarUrl("")).toBe("");
  });

  it("leaves non-google/youtube urls unchanged", () => {
    const genius = "https://images.genius.com/abc12345.640x640x1.jpg";
    expect(toMaxQualityAvatarUrl(genius)).toBe(genius);

    const custom = "https://example.com/avatar.png";
    expect(toMaxQualityAvatarUrl(custom)).toBe(custom);
  });

  it("upgrades googleusercontent.com width/height formatted avatars to =s0", () => {
    const original =
      "https://lh3.googleusercontent.com/a/abc123def456=w512-h512-l90-rj";
    expect(toMaxQualityAvatarUrl(original)).toBe(
      "https://lh3.googleusercontent.com/a/abc123def456=s0",
    );
  });

  it("upgrades yt3.ggpht.com scale formatted avatars to =s0", () => {
    const original =
      "https://yt3.ggpht.com/a/abc123def456=s88-c-k-c0x00ffffff-no-rj";
    expect(toMaxQualityAvatarUrl(original)).toBe(
      "https://yt3.ggpht.com/a/abc123def456=s0",
    );
  });

  it("appends =s0 when no parameter suffix is present", () => {
    const original = "https://yt3.googleusercontent.com/a/abc123def456";
    expect(toMaxQualityAvatarUrl(original)).toBe(
      "https://yt3.googleusercontent.com/a/abc123def456=s0",
    );
  });

  it("retains =s0 if already at maximum quality", () => {
    const original = "https://yt3.ggpht.com/a/abc123def456=s0";
    expect(toMaxQualityAvatarUrl(original)).toBe(
      "https://yt3.ggpht.com/a/abc123def456=s0",
    );
  });

  it("supports an explicit bounded size for grid/list artist cards", () => {
    expect(
      toMaxQualityAvatarUrl(
        "https://lh3.googleusercontent.com/a/abc123=w120-h120-l90-rj",
        512,
      ),
    ).toBe("https://lh3.googleusercontent.com/a/abc123=s512");
    expect(
      toMaxQualityAvatarUrl("https://yt3.ggpht.com/a/abc123=s88-c-rj", 512),
    ).toBe("https://yt3.ggpht.com/a/abc123=s512");
  });
});

describe("toAccountAvatarUrl", () => {
  it("requests compact sized avatars from GitHub and Discord CDNs", () => {
    expect(
      toAccountAvatarUrl("https://avatars.githubusercontent.com/u/12345?v=4"),
    ).toBe("https://avatars.githubusercontent.com/u/12345?v=4&s=128");

    expect(
      toAccountAvatarUrl(
        "https://avatars.githubusercontent.com/u/12345?v=4&size=400",
        96,
      ),
    ).toBe("https://avatars.githubusercontent.com/u/12345?v=4&s=96");

    expect(
      toAccountAvatarUrl(
        "https://cdn.discordapp.com/avatars/123/abc.png?size=512",
      ),
    ).toBe("https://cdn.discordapp.com/avatars/123/abc.png?size=128");
  });

  it("delegates Google/YouTube avatar sizing cleanly", () => {
    expect(
      toAccountAvatarUrl(
        "https://lh3.googleusercontent.com/a/abc123=s96-c",
        128,
      ),
    ).toBe("https://lh3.googleusercontent.com/a/abc123=s128");
  });
});
