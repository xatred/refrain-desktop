// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRoot, Root } from "react-dom/client";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import LibraryPage from "./LibraryPage";
import { resetRememberedLibrarySectionForTest } from "../lib/librarySectionMemory";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

// Mock scrollTo in jsdom
if (typeof Element.prototype.scrollTo !== "function") {
  Element.prototype.scrollTo = vi.fn();
}

describe("LibraryPage", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    localStorage.clear();
    resetRememberedLibrarySectionForTest();
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    document.body.removeChild(container);
  });

  it("renders with empty state", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });
    expect(container.innerHTML).toBeTruthy();
  });

  it("renders with corrupted track in local likes without crashing", async () => {
    localStorage.setItem(
      "refrain_local_likes",
      JSON.stringify([
        { id: "corrupt-1" }, // missing title, artists, etc.
        { id: "corrupt-2", title: "Some song" }, // missing artists
        { id: "corrupt-3", title: "Song 3", artists: "" }, // empty artists
        { id: "normal-1", title: "Troubles", artists: "glaive, kurtains" },
      ]),
    );

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library?view=all"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });
    expect(container.innerHTML).toBeTruthy();
  });

  it("renders likes view when artists is an array or object without crashing (text.split error)", async () => {
    localStorage.setItem(
      "refrain_local_likes",
      JSON.stringify([
        {
          id: "track-array-artists",
          title: "Array Artists Song",
          artists: ["glaive", "kurtains"],
        },
        {
          id: "track-obj-artists",
          title: "Obj Artists Song",
          artists: [{ name: "LONOWN", id: "123" }],
        },
        {
          id: "track-normal",
          title: "Normal Song",
          artists: "Artist Name",
        },
      ]),
    );

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });
    expect(container.innerHTML).toBeTruthy();
    expect(container.textContent).toContain("3 songs");
  });

  it("renders artists and albums tabs with corrupted track", async () => {
    localStorage.setItem(
      "refrain_local_likes",
      JSON.stringify([
        { id: "corrupt-1" },
        { id: "corrupt-2", title: "Some song" },
        {
          id: "normal-1",
          title: "Troubles",
          artists: "glaive, kurtains",
          album: { id: "alb-1", title: "Alb 1" },
        },
      ]),
    );

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library?view=artists"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });
    expect(container.innerHTML).toBeTruthy();

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library?view=albums"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });
    expect(container.innerHTML).toBeTruthy();
  });

  it("remembers the last library section when returning to /library without a view param", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library?view=playlists"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/library"]}>
          <LibraryPage />
        </MemoryRouter>,
      );
    });

    expect(container.querySelector("h2")?.textContent).toBe("Playlists");
  });
});
