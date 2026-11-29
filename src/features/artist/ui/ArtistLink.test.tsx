// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createRoot, Root } from "react-dom/client";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import ArtistLink from "./ArtistLink";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe("ArtistLink", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    document.body.removeChild(container);
  });

  it("handles string artists", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <ArtistLink artists="glaive, kurtains" />
        </MemoryRouter>,
      );
    });
    expect(container.textContent).toContain("glaive");
    expect(container.textContent).toContain("kurtains");
  });

  it("handles array of strings without throwing text.split error", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <ArtistLink artists={["glaive", "kurtains"] as any} />
        </MemoryRouter>,
      );
    });
    expect(container.textContent).toContain("glaive");
    expect(container.textContent).toContain("kurtains");
  });

  it("handles array of objects without throwing text.split error", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <ArtistLink artists={[{ name: "LONOWN", id: "1" }] as any} />
        </MemoryRouter>,
      );
    });
    expect(container.textContent).toContain("LONOWN");
  });

  it("handles undefined, null, or empty string gracefully", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <ArtistLink artists={undefined} name={undefined} />
        </MemoryRouter>,
      );
    });
    expect(container.innerHTML).toBe("");
  });
});
