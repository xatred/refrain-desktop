import React, { act } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import MiniPlayer from "./MiniPlayer";

// @ts-expect-error - act support flag in vitest browserless DOM environment
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light" }),
}));

vi.mock("@/languages", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    locale: "en",
  }),
}));

vi.mock("@/features/library/hooks", () => ({
  useIsTrackLiked: () => false,
  useToggleTrackLike: () => vi.fn(),
}));

vi.mock("../hooks/useSongMenuItems", () => ({
  useSongMenuItems: () => [],
}));

vi.mock("../engine/playerEngine", async () => {
  const { usePlayerStore } = await import("../store/playerStore");
  return {
    playerEngine: {
      subscribe: (listener: () => void) => usePlayerStore.subscribe(listener),
      getSnapshot: () => usePlayerStore.getState(),
      togglePlayPause: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      seek: vi.fn(),
      setVolume: vi.fn(),
      setShuffle: vi.fn(),
      setRepeat: vi.fn(),
    },
  };
});

vi.mock("./EqualizerPicker", () => ({
  EqualizerPicker: () => <div data-testid="eq-picker">Equalizer Content</div>,
}));

vi.mock("./SpeedPitchPicker", () => ({
  SpeedPitchPicker: () => <div data-testid="speed-picker">Speed Content</div>,
}));

import { usePlayerStore } from "../store/playerStore";

describe("MiniPlayer layout", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    usePlayerStore.setState({
      status: "playing",
      positionMs: 10_000,
      durationMs: 121_000,
      currentTrack: {
        id: "t1",
        title: "Test Song",
        artists: "Test Artist",
        coverUrl: "",
        durationMs: 121_000,
        playCount: 0,
      },
      shuffle: false,
      repeat: "off",
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("renders centered shuffle/prev/play/next/repeat controls and timeline slider", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <MiniPlayer embedded />
        </MemoryRouter>,
      );
    });

    const shuffle = container.querySelector('button[aria-label="Shuffle"]');
    const prev = container.querySelector('button[aria-label="Previous track"]');
    const play = container.querySelector('button[aria-label="Pause"]');
    const next = container.querySelector('button[aria-label="Next track"]');
    const repeat = container.querySelector(
      'button[aria-label="player.repeat_off"]',
    );

    expect(shuffle).not.toBeNull();
    expect(prev).not.toBeNull();
    expect(play).not.toBeNull();
    expect(next).not.toBeNull();
    expect(repeat).not.toBeNull();
    expect(shuffle!.parentElement).toBe(play!.parentElement);

    const slider = container.querySelector('[role="slider"]');
    expect(slider).not.toBeNull();
    expect(container.textContent).toContain("0:10");
    expect(container.textContent).toContain("2:01");
  });

  it("combines equalizer and speed into one audio effects popover button", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <MiniPlayer embedded />
        </MemoryRouter>,
      );
    });

    const effectsBtn = container.querySelector(
      'button[aria-label="player.audio_effects"]',
    ) as HTMLButtonElement | null;
    expect(effectsBtn).not.toBeNull();
    expect(
      container.querySelector('button[aria-label="player.equalizer"]'),
    ).toBeNull();
    expect(
      container.querySelector('button[aria-label="player.playback_speed"]'),
    ).toBeNull();

    act(() => {
      effectsBtn!.click();
    });
    expect(container.querySelector('[data-testid="eq-picker"]')).not.toBeNull();

    const tabs = container.querySelectorAll('button[role="tab"]');
    expect(tabs).toHaveLength(2);
    act(() => {
      (tabs[1] as HTMLButtonElement).click();
    });
    expect(
      container.querySelector('[data-testid="speed-picker"]'),
    ).not.toBeNull();
  });
});
