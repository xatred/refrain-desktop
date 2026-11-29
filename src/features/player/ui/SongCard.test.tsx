import React, { act } from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createRoot, Root } from "react-dom/client";
import SongCard from "./SongCard";
import { MemoryRouter } from "react-router-dom";

describe("SongCard", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  it("renders without crashing with empty coverUrl and shows placeholder", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <SongCard title="type london" artists="ONDA ANDAR" coverUrl="" />
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain("type london");
    expect(container.textContent).toContain("ONDA ANDAR");
    // Should have an SVG icon for the music note placeholder
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(0);
  });
});
