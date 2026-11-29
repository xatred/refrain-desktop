import { afterEach, describe, expect, it, vi } from "vitest";

const baseUrlMock = vi.hoisted(() => ({
  getApiBaseUrl: vi.fn(() => "https://api.example.com"),
}));

vi.mock("@/shared/api/baseUrl", () => ({
  getApiBaseUrl: baseUrlMock.getApiBaseUrl,
}));

import { loadAmbientScript } from "./ambientScripts";

afterEach(() => {
  vi.restoreAllMocks();
  baseUrlMock.getApiBaseUrl.mockReturnValue("https://api.example.com");
});

describe("loadAmbientScript", () => {
  it("skips fetching when no API base URL is configured", async () => {
    baseUrlMock.getApiBaseUrl.mockReturnValue("");
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(loadAmbientScript("track-no-api")).resolves.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("ignores HTML fallback responses instead of treating them as worker JS", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<!doctype html><html></html>", {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
    );

    await expect(loadAmbientScript("track-html-type")).resolves.toBeNull();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("  <html><body>404</body></html>", {
        status: 200,
        headers: { "content-type": "text/plain" },
      }),
    );

    await expect(loadAmbientScript("track-html-body")).resolves.toBeNull();
  });

  it("returns valid ambient scripts served by the API", async () => {
    const js = "ambient(() => ({ frame() {} }));";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(js, {
        status: 200,
        headers: { "content-type": "application/javascript" },
      }),
    );

    await expect(loadAmbientScript("track-ok")).resolves.toBe(js);
  });
});
