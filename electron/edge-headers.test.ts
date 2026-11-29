import { describe, expect, it } from "vitest";
import { isEdgeUrl, setEdgeKey, withEdgeHeaders } from "./edge-headers";

const KEY = "k".repeat(32);

describe("edge headers", () => {
  it("covers the api hosts over https only", () => {
    expect(isEdgeUrl("http://api.refrain.app/v1/me")).toBe(false);
    expect(isEdgeUrl("https://link.refrain.app/track?id=x")).toBe(false);
    expect(isEdgeUrl("https://api.refrain.app.evil.example/")).toBe(false);
    expect(isEdgeUrl("not a url")).toBe(false);
  });

  it("adds the edge key and the clearance cookie, keeping what the request already sends", () => {
    const state = { key: KEY, clearance: "abc.def-123_456789" };
    expect(withEdgeHeaders({ Accept: "*/*" }, state)).toEqual({
      Accept: "*/*",
      "x-refrain-edge": KEY,
      Cookie: "cf_clearance=abc.def-123_456789",
    });
    expect(
      withEdgeHeaders({ cookie: "a=1", "X-Refrain-Edge": "own" }, state),
    ).toEqual({
      "X-Refrain-Edge": "own",
      Cookie: "a=1; cf_clearance=abc.def-123_456789",
    });
    expect(
      withEdgeHeaders({ Cookie: "cf_clearance=already; b=2" }, state),
    ).toEqual({ Cookie: "cf_clearance=already; b=2", "x-refrain-edge": KEY });
  });

  it("sends nothing it does not hold", () => {
    expect(withEdgeHeaders({ A: "1" }, { key: null, clearance: null })).toEqual(
      { A: "1" },
    );
  });

  it("takes only a well formed key", () => {
    setEdgeKey(KEY);
    expect(withEdgeHeaders({})["x-refrain-edge"]).toBe(KEY);
    setEdgeKey("bad key with spaces");
    expect(withEdgeHeaders({})["x-refrain-edge"]).toBeUndefined();
    setEdgeKey(KEY);
    setEdgeKey(null);
    expect(withEdgeHeaders({})["x-refrain-edge"]).toBeUndefined();
  });
});
