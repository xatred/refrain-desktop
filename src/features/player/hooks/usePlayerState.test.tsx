import React, { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";

// @ts-expect-error - act support flag in vitest browserless DOM environment
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("../engine/playerEngine", async () => {
  const { usePlayerStore } = await import("../store/playerStore");
  return {
    playerEngine: {
      subscribe: (listener: () => void) => usePlayerStore.subscribe(listener),
      getSnapshot: () => usePlayerStore.getState(),
    },
  };
});

import { usePlayerStore } from "../store/playerStore";
import { shallowEqual, usePlayerSelector } from "./usePlayerState";

describe("usePlayerSelector", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    usePlayerStore.setState({
      status: "paused",
      positionMs: 0,
      volume: 0.8,
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("skips re-renders when unrelated PlayerState fields like positionMs update", () => {
    let renders = 0;
    function StatusBadge() {
      renders += 1;
      const { status, volume } = usePlayerSelector(
        (s) => ({ status: s.status, volume: s.volume }),
        shallowEqual,
      );
      return (
        <span>
          {status}:{volume}
        </span>
      );
    }

    act(() => {
      root.render(<StatusBadge />);
    });
    expect(renders).toBe(1);
    expect(container.textContent).toBe("paused:0.8");

    // Simulate 4Hz playback positionMs ticks
    act(() => {
      usePlayerStore.getState().setPosition(1250);
      usePlayerStore.getState().setPosition(2500);
      usePlayerStore.getState().setPosition(3750);
    });
    expect(renders).toBe(1);

    // Updating a selected field triggers exactly one render
    act(() => {
      usePlayerStore.setState({ status: "playing" });
    });
    expect(renders).toBe(2);
    expect(container.textContent).toBe("playing:0.8");
  });
});
