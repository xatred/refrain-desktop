import { describe, expect, it, vi, afterEach } from "vitest";
import {
  revealDurationMs,
  revealOriginFromEvent,
  revealOriginPercent,
  revealRadius,
  revealRadiusPercent,
  revealThemeChange,
} from "./themeReveal";

describe("themeReveal", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("computes reveal radius covering the farthest viewport corner with margin", () => {
    const rWindow = revealRadius(
      { x: 600, y: 390 },
      { width: 1200, height: 780 },
    );
    expect(rWindow).toBe(Math.ceil(Math.hypot(600, 390)) + 2);

    const rFullscreen = revealRadius(
      { x: 1800, y: 500 },
      { width: 2560, height: 1440 },
    );
    expect(rFullscreen).toBe(Math.ceil(Math.hypot(1800, 940)) + 2);
    expect(rFullscreen).toBeGreaterThan(2000);
  });

  it("scales duration smoothly for large fullscreen resolutions while preserving base duration", () => {
    expect(revealDurationMs(720)).toBe(480);
    expect(revealDurationMs(900)).toBe(480);

    const d1080p = revealDurationMs(1400);
    expect(d1080p).toBeGreaterThan(550);
    expect(d1080p).toBeLessThanOrEqual(640);

    expect(revealDurationMs(4000)).toBe(640);
  });

  it("uses element center for keyboard-triggered clicks", () => {
    const origin = revealOriginFromEvent({
      clientX: 0,
      clientY: 0,
      detail: 0,
      currentTarget: {
        getBoundingClientRect: () =>
          ({ left: 100, top: 200, width: 80, height: 40 }) as DOMRect,
      },
    });
    expect(origin).toEqual({ x: 140, y: 220 });

    const pointerOrigin = revealOriginFromEvent({
      clientX: 512,
      clientY: 340,
      detail: 1,
    });
    expect(pointerOrigin).toEqual({ x: 512, y: 340 });

    expect(
      revealOriginPercent({ x: 640, y: 360 }, { width: 1280, height: 720 }),
    ).toEqual({ x: 50, y: 50 });
    expect(
      revealRadiusPercent({ x: 640, y: 360 }, { width: 1280, height: 720 }),
    ).toBeGreaterThan(70);
  });

  it("animates with scaled duration when startViewTransition is available", async () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(2560);
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(1440);

    const animateMock = vi.fn();
    const originalAnimate = document.documentElement.animate;
    document.documentElement.animate =
      animateMock as unknown as typeof document.documentElement.animate;

    let resolveReady!: () => void;
    const ready = new Promise<void>((res) => {
      resolveReady = res;
    });

    (
      document as Document & {
        startViewTransition?: (cb: () => void) => ViewTransition;
      }
    ).startViewTransition = vi.fn((cb: () => void) => {
      cb();
      return {
        ready,
        finished: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        skipTransition: vi.fn(),
        types: new Set<string>(),
      } as unknown as ViewTransition;
    });

    try {
      const apply = vi.fn();
      revealThemeChange(apply, { x: 400, y: 300 });
      expect(apply).toHaveBeenCalledTimes(1);

      resolveReady();
      await ready;
      await Promise.resolve();

      expect(animateMock).toHaveBeenCalledTimes(1);
      const [keyframes, options] = animateMock.mock.calls[0];
      expect(keyframes).toMatchObject({
        clipPath: [
          expect.stringMatching(/^circle\(0% at 15\.625% 20\.833%\)$/),
          expect.stringMatching(/^circle\(\d+\.\d+% at 15\.625% 20\.833%\)$/),
        ],
      });
      expect(options).toMatchObject({
        duration: 640,
        pseudoElement: "::view-transition-new(root)",
      });
    } finally {
      Reflect.deleteProperty(document, "startViewTransition");
      if (originalAnimate) {
        document.documentElement.animate = originalAnimate;
      } else {
        Reflect.deleteProperty(document.documentElement, "animate");
      }
    }
  });
});
