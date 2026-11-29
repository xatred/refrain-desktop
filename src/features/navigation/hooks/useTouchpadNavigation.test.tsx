import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

const { historyState, mockNavigate } = vi.hoisted(() => ({
  historyState: { canGoBack: false, canGoForward: false },
  mockNavigate: vi.fn(),
}));

vi.mock("@/widgets/header/lib/useHistoryNavigation", () => ({
  useHistoryNavigation: () => ({
    canGoBack: historyState.canGoBack,
    canGoForward: historyState.canGoForward,
    goBack: () => mockNavigate(-1),
    goForward: () => mockNavigate(1),
  }),
}));

vi.mock("@/features/shortcuts", () => ({
  useShortcutsStore: {
    getState: () => ({ isRecording: false }),
  },
}));

vi.mock("../utils/shortcutGuards", () => ({
  isBlockingOverlayOpen: () => false,
}));

import {
  useTouchpadNavigation,
  type TouchpadSwipeIndicatorState,
} from "./useTouchpadNavigation";

describe("useTouchpadNavigation", () => {
  let container: HTMLDivElement;
  let root: Root;
  let latestIndicator: TouchpadSwipeIndicatorState | null;

  function Probe({ enabled = true }: { enabled?: boolean }) {
    latestIndicator = useTouchpadNavigation({ enabled });
    return null;
  }

  function dispatchSwipeWheel(
    target: EventTarget,
    events: Array<{
      deltaX: number;
      deltaY?: number;
      ctrlKey?: boolean;
      deltaMode?: number;
    }>,
  ) {
    for (const item of events) {
      act(() => {
        target.dispatchEvent(
          new WheelEvent("wheel", {
            bubbles: true,
            deltaX: item.deltaX,
            deltaY: item.deltaY ?? 0,
            ctrlKey: item.ctrlKey ?? false,
            deltaMode: item.deltaMode ?? 0,
          }),
        );
      });
    }
  }

  beforeEach(() => {
    vi.useFakeTimers();
    historyState.canGoBack = true;
    historyState.canGoForward = false;
    mockNavigate.mockReset();
    latestIndicator = null;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.useRealTimers();
  });

  it("navigates back on a two-finger swipe right (negative deltaX) and locks inertia tail", () => {
    act(() => {
      root.render(<Probe />);
    });

    dispatchSwipeWheel(window, [{ deltaX: -35 }, { deltaX: -65 }]);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(-1);
    expect(latestIndicator).toMatchObject({
      direction: "back",
      progress: 1,
      triggered: true,
    });

    // Tail momentum events within the same flick should not trigger again
    dispatchSwipeWheel(window, [{ deltaX: -80 }, { deltaX: -80 }]);
    expect(mockNavigate).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(latestIndicator).toBeNull();
  });

  it("navigates forward on a two-finger swipe left when canGoForward is true", () => {
    historyState.canGoBack = false;
    historyState.canGoForward = true;
    act(() => {
      root.render(<Probe />);
    });

    dispatchSwipeWheel(window, [{ deltaX: 40 }, { deltaX: 60 }]);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(1);
  });

  it("does not navigate when unavailable in that direction or disabled", () => {
    historyState.canGoBack = false;
    historyState.canGoForward = false;
    act(() => {
      root.render(<Probe />);
    });

    dispatchSwipeWheel(window, [{ deltaX: -60 }, { deltaX: -60 }]);
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(latestIndicator).toBeNull();

    historyState.canGoBack = true;
    act(() => {
      root.render(<Probe enabled={false} />);
    });
    dispatchSwipeWheel(window, [{ deltaX: -60 }, { deltaX: -60 }]);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("ignores pinch zoom, vertical scrolling, and horizontal scrollable carousels", () => {
    const scroller = document.createElement("div");
    scroller.style.overflowX = "auto";
    Object.defineProperty(scroller, "scrollWidth", { value: 600 });
    Object.defineProperty(scroller, "clientWidth", { value: 200 });
    container.appendChild(scroller);

    act(() => {
      root.render(<Probe />);
    });

    // Pinch zoom
    dispatchSwipeWheel(window, [
      { deltaX: -60, ctrlKey: true },
      { deltaX: -60, ctrlKey: true },
    ]);
    expect(mockNavigate).not.toHaveBeenCalled();

    // Vertical scroll
    dispatchSwipeWheel(window, [
      { deltaX: -10, deltaY: -80 },
      { deltaX: -10, deltaY: -80 },
    ]);
    expect(mockNavigate).not.toHaveBeenCalled();

    // Inside horizontal scrollable row
    dispatchSwipeWheel(scroller, [{ deltaX: -60 }, { deltaX: -60 }]);
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
