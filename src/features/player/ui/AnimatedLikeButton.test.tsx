import React, { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { AnimatedLikeButton } from "./AnimatedLikeButton";

// @ts-expect-error - act support flag in vitest browserless DOM environment
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("AnimatedLikeButton", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("fires ring and burst particles when liking the current track", () => {
    const onClick = vi.fn();

    act(() => {
      root.render(
        <AnimatedLikeButton
          trackId="track-1"
          liked={false}
          ariaLabel="Like"
          onClick={onClick}
        />,
      );
    });

    expect(container.querySelector('[data-like-burst="ring"]')).toBeNull();
    expect(
      container.querySelectorAll('[data-like-burst="particle"]').length,
    ).toBe(0);

    act(() => {
      root.render(
        <AnimatedLikeButton
          trackId="track-1"
          liked={true}
          ariaLabel="Unlike"
          onClick={onClick}
        />,
      );
    });

    expect(container.querySelector('[data-like-burst="ring"]')).not.toBeNull();
    expect(
      container.querySelectorAll('[data-like-burst="particle"]').length,
    ).toBe(7);

    act(() => {
      root.render(
        <AnimatedLikeButton
          trackId="track-1"
          liked={false}
          ariaLabel="Like"
          onClick={onClick}
        />,
      );
    });

    expect(container.querySelector('[data-like-burst="ring"]')).toBeNull();
    expect(
      container.querySelectorAll('[data-like-burst="particle"]').length,
    ).toBe(0);
  });

  it("does not fire burst animation when switching to an already-liked track", () => {
    const onClick = vi.fn();

    act(() => {
      root.render(
        <AnimatedLikeButton
          trackId="track-1"
          liked={false}
          ariaLabel="Like"
          onClick={onClick}
        />,
      );
    });

    act(() => {
      root.render(
        <AnimatedLikeButton
          trackId="track-2"
          liked={true}
          ariaLabel="Unlike"
          onClick={onClick}
        />,
      );
    });

    expect(container.querySelector('[data-like-burst="ring"]')).toBeNull();
    expect(
      container.querySelectorAll('[data-like-burst="particle"]').length,
    ).toBe(0);
  });
});
