import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { _resetRulerTickAudioForTest, playRulerTick } from "./rulerTickSound";

describe("rulerTickSound", () => {
  beforeEach(() => {
    _resetRulerTickAudioForTest();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("silently no-ops when AudioContext is unavailable", () => {
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("webkitAudioContext", undefined);

    expect(() => playRulerTick()).not.toThrow();
  });

  it("synthesizes a short tick impulse and throttles rapid calls", () => {
    const start = vi.fn();
    const stop = vi.fn();
    const connectOsc = vi.fn();
    const connectGain = vi.fn();
    const freqSet = vi.fn();
    const freqRamp = vi.fn();
    const gainSet = vi.fn();
    const gainRamp = vi.fn();

    const mockCtx = {
      state: "running",
      currentTime: 1.5,
      destination: {},
      resume: vi.fn().mockResolvedValue(undefined),
      createOscillator: vi.fn(() => ({
        type: "sine",
        frequency: {
          setValueAtTime: freqSet,
          exponentialRampToValueAtTime: freqRamp,
        },
        connect: connectOsc,
        disconnect: vi.fn(),
        start,
        stop,
        onended: null as (() => void) | null,
      })),
      createGain: vi.fn(() => ({
        gain: {
          setValueAtTime: gainSet,
          exponentialRampToValueAtTime: gainRamp,
        },
        connect: connectGain,
        disconnect: vi.fn(),
      })),
    };

    const AudioContextMock = vi.fn(function AudioContextCtor() {
      return mockCtx;
    });
    vi.stubGlobal("AudioContext", AudioContextMock);

    let nowMs = 100;
    vi.spyOn(performance, "now").mockImplementation(() => nowMs);

    playRulerTick({ major: false });
    expect(AudioContextMock).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(1);
    expect(freqSet).toHaveBeenCalledWith(1420, 1.5);

    // Immediate next tick within throttle window is skipped
    nowMs = 105;
    playRulerTick({ major: true });
    expect(start).toHaveBeenCalledTimes(1);

    // After throttle interval passes, major tick plays cleanly
    nowMs = 130;
    playRulerTick({ major: true });
    expect(start).toHaveBeenCalledTimes(2);
    expect(freqSet).toHaveBeenLastCalledWith(1750, 1.5);
  });
});
