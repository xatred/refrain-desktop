import { afterEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  innertubeCreate: vi.fn(),
  getClientVisitorData: vi.fn(async () => "CgtVISITOR"),
}));

vi.mock("youtubei.js/web", () => ({
  Innertube: { create: hoisted.innertubeCreate },
  Platform: { shim: {} },
}));

vi.mock("../session/visitorSession", () => ({
  getClientVisitorData: hoisted.getClientVisitorData,
}));

import {
  resetWebRemixSession,
  resolveWebRemixAudioStream,
} from "./webRemixAudio";

afterEach(() => {
  vi.restoreAllMocks();
  hoisted.innertubeCreate.mockReset();
  hoisted.getClientVisitorData.mockClear();
  resetWebRemixSession();
  delete (window as { refrainElectron?: unknown }).refrainElectron;
});

describe("resolveWebRemixAudioStream", () => {
  it("omits credentials on Innertube fetches so open-CORS responses never fail preflight", async () => {
    let capturedFetch: typeof fetch | undefined;
    const deciphered =
      "https://rr1.googlevideo.com/videoplayback?itag=251&expire=1900000000";
    hoisted.innertubeCreate.mockImplementation(
      async (config: { fetch: typeof fetch }) => {
        capturedFetch = config.fetch;
        return {
          session: { player: {} },
          getBasicInfo: async () => ({
            playability_status: { status: "OK" },
            streaming_data: {
              adaptive_formats: [
                {
                  itag: 251,
                  has_audio: true,
                  has_video: false,
                  mime_type: 'audio/webm; codecs="opus"',
                  bitrate: 140_000,
                  decipher: async () => deciphered,
                },
              ],
            },
          }),
        };
      },
    );
    (window as { refrainElectron?: unknown }).refrainElectron = {
      mintPoToken: vi.fn(async () => "po-token-123"),
    };
    const globalFetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}"));

    const stream = await resolveWebRemixAudioStream("dQw4w9WgXcQ");

    expect(stream.url).toContain("pot=po-token-123");
    await capturedFetch?.("https://www.youtube.com/youtubei/v1/player", {
      credentials: "include",
    });
    expect(globalFetchSpy).toHaveBeenCalledWith(
      "https://www.youtube.com/youtubei/v1/player",
      expect.objectContaining({ credentials: "omit" }),
    );
  });

  it("times out a hung PoToken or Innertube attempt instead of stalling playback resolution", async () => {
    vi.useFakeTimers();
    try {
      hoisted.innertubeCreate.mockReturnValue(new Promise(() => {}));
      (window as { refrainElectron?: unknown }).refrainElectron = {
        mintPoToken: vi.fn(() => new Promise(() => {})),
      };

      const pending = resolveWebRemixAudioStream("dQw4w9WgXcQ");
      const assertion = expect(pending).rejects.toThrow(/timed out/i);
      await vi.advanceTimersByTimeAsync(7_000);
      await assertion;
    } finally {
      vi.useRealTimers();
    }
  });
});
