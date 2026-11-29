import { describe, expect, it } from "vitest";
import {
  describeNetSimulation,
  parseNetSimulation,
  simulatedFailureFor,
  simulatedStatusLine,
} from "./simulation";

describe("parseNetSimulation", () => {
  it("is off without REFRAIN_SIMULATE", () => {
    expect(parseNetSimulation({})).toBeNull();
    expect(parseNetSimulation({ REFRAIN_SIMULATE: " , " })).toBeNull();
  });

  it("combines scenarios and reads the country override", () => {
    const sim = parseNetSimulation({
      REFRAIN_SIMULATE: "youtube-blocked, refrain-timeout",
      REFRAIN_SIMULATE_COUNTRY: "ru",
    });
    expect(sim).toEqual({
      youtube: "blocked",
      refuseStreams: false,
      refrain: "timeout",
      country: "RU",
      refrainOrigins: [],
    });
    expect(describeNetSimulation(sim!)).toBe(
      "youtube blocked, refrain timeout, country RU",
    );
  });

  it("rejects typos instead of silently simulating nothing", () => {
    expect(() => parseNetSimulation({ REFRAIN_SIMULATE: "yt-down" })).toThrow(
      /unknown REFRAIN_SIMULATE scenario: yt-down/,
    );
  });

  it("ignores a malformed country", () => {
    expect(
      parseNetSimulation({
        REFRAIN_SIMULATE: "youtube-blocked",
        REFRAIN_SIMULATE_COUNTRY: "Russia",
      })?.country,
    ).toBeNull();
  });
});

describe("simulatedFailureFor", () => {
  const youtubeDown = parseNetSimulation({
    REFRAIN_SIMULATE: "youtube-timeout",
  })!;
  const refrainDown = parseNetSimulation({
    REFRAIN_SIMULATE: "refrain-down",
    VITE_API_URL: "http://localhost:1337/",
  })!;

  it("fails every youtube host and nothing else", () => {
    for (const url of [
      "https://www.youtube.com/generate_204",
      "https://music.youtube.com/youtubei/v1/player",
      "https://rr3---sn-abc.googlevideo.com/videoplayback?id=1",
      "https://i.ytimg.com/vi/abc/hqdefault.jpg",
      "https://yt3.ggpht.com/avatar",
    ])
      expect(simulatedFailureFor(url, youtubeDown)).toBe("timeout");
    for (const url of [
      "https://www.google.com/generate_204",
      "https://cloudflare.com/cdn-cgi/trace",
      "https://api.refrain.app/health",
      "https://notyoutube.com/",
      "refrain-local://track/1",
    ])
      expect(simulatedFailureFor(url, youtubeDown)).toBeNull();
  });

  it("fails server hosts and the configured dev api, but not the dev server", () => {
    expect(
      simulatedFailureFor("https://api.refrain.app/v1/me", refrainDown),
    ).toBe("blocked");
    expect(
      simulatedFailureFor("https://covers.refrain.app/x.jpg", refrainDown),
    ).toBe("blocked");
    expect(
      simulatedFailureFor("http://localhost:1337/v1/search", refrainDown),
    ).toBe("blocked");
    expect(
      simulatedFailureFor("http://localhost:5173/src/main.tsx", refrainDown),
    ).toBeNull();
    expect(
      simulatedFailureFor("https://www.youtube.com/generate_204", refrainDown),
    ).toBeNull();
  });
});

describe("simulatedStatusLine", () => {
  const refused = parseNetSimulation({ REFRAIN_SIMULATE: "youtube-refused" })!;

  it("answers 403 to googlevideo streams only", () => {
    expect(
      simulatedStatusLine(
        "https://rr1---sn-x.googlevideo.com/videoplayback?range=0-1",
        "GET",
        refused,
      ),
    ).toBe("HTTP/1.1 403 Forbidden");
    expect(
      simulatedStatusLine(
        "https://music.youtube.com/youtubei/v1/player",
        "POST",
        refused,
      ),
    ).toBeNull();
    expect(
      simulatedStatusLine(
        "https://rr1---sn-x.googlevideo.com/videoplayback",
        "OPTIONS",
        refused,
      ),
    ).toBeNull();
  });

  it("leaves youtube reachable so only playback is refused", () => {
    expect(
      simulatedFailureFor("https://www.youtube.com/generate_204", refused),
    ).toBeNull();
  });
});
