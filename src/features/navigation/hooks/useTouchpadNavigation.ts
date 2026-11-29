import { useEffect, useRef, useState } from "react";
import { useShortcutsStore } from "@/features/shortcuts";
import { useHistoryNavigation } from "@/widgets/header/lib/useHistoryNavigation";
import { isBlockingOverlayOpen } from "../utils/shortcutGuards";

export type TouchpadSwipeDirection = "back" | "forward";

export interface TouchpadSwipeIndicatorState {
  direction: TouchpadSwipeDirection;
  progress: number;
  triggered: boolean;
}

export interface UseTouchpadNavigationOptions {
  enabled?: boolean;
}

const SWIPE_SHOW_PX = 16;
const SWIPE_TRIGGER_PX = 90;
const MIN_EVENTS_TO_TRIGGER = 2;
const GESTURE_IDLE_MS = 160;
const POST_TRIGGER_COOLDOWN_MS = 420;
const INDICATOR_LINGER_MS = 220;

function isInsideNoNavOrHorizontalScroller(
  target: EventTarget | null,
): boolean {
  if (!(target instanceof Element)) return false;

  if (
    target.closest(
      '[data-no-touchpad-nav], [role="slider"], input[type="range"]',
    )
  ) {
    return true;
  }

  let el: Element | null = target;
  while (el && el !== document.documentElement) {
    if (el.scrollWidth > el.clientWidth + 2) {
      const { overflowX } = window.getComputedStyle(el);
      if (overflowX === "auto" || overflowX === "scroll") {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export function useTouchpadNavigation({
  enabled = true,
}: UseTouchpadNavigationOptions = {}): TouchpadSwipeIndicatorState | null {
  const { canGoBack, canGoForward, goBack, goForward } = useHistoryNavigation();
  const [indicator, setIndicator] =
    useState<TouchpadSwipeIndicatorState | null>(null);

  const stateRef = useRef({
    canGoBack,
    canGoForward,
    goBack,
    goForward,
    enabled,
  });
  stateRef.current = { canGoBack, canGoForward, goBack, goForward, enabled };

  useEffect(() => {
    if (!enabled) {
      setIndicator(null);
    }
  }, [enabled]);

  useEffect(() => {
    let accX = 0;
    let accY = 0;
    let eventCount = 0;
    let lockedToScroller = false;
    let lockedUntilPause = false;
    let cooldownUntil = 0;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let lingerTimer: ReturnType<typeof setTimeout> | null = null;

    const resetGesture = () => {
      accX = 0;
      accY = 0;
      eventCount = 0;
      lockedToScroller = false;
      lockedUntilPause = false;
    };

    const scheduleIdleReset = () => {
      if (idleTimer !== null) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        idleTimer = null;
        resetGesture();
        setIndicator((prev) => (prev?.triggered ? prev : null));
      }, GESTURE_IDLE_MS);
    };

    const onWheel = (event: WheelEvent) => {
      const current = stateRef.current;
      if (!current.enabled) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.deltaMode !== 0) return;

      // Wait out the remaining momentum tail cleanly after a swipe fires.
      if (lockedUntilPause) {
        scheduleIdleReset();
        return;
      }

      if (useShortcutsStore.getState().isRecording || isBlockingOverlayOpen()) {
        resetGesture();
        setIndicator(null);
        return;
      }

      const now = Date.now();
      if (now < cooldownUntil) {
        scheduleIdleReset();
        return;
      }

      if (eventCount === 0) {
        lockedToScroller = isInsideNoNavOrHorizontalScroller(event.target);
      }

      scheduleIdleReset();

      if (lockedToScroller) return;

      const dx = event.deltaX;
      const dy = event.deltaY;

      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

      // Ignore vertical or predominantly diagonal vertical scrolls.
      if (
        Math.abs(dy) > Math.abs(dx) * 1.15 &&
        Math.abs(accX) < SWIPE_SHOW_PX
      ) {
        return;
      }

      accX += dx;
      accY += dy;
      eventCount += 1;

      if (Math.abs(accY) > Math.abs(accX) * 0.9 && Math.abs(accY) > 24) {
        accX = 0;
        accY = 0;
        setIndicator(null);
        return;
      }

      if (Math.abs(accX) < SWIPE_SHOW_PX) {
        setIndicator(null);
        return;
      }

      // Natural trackpad polarity: dragging two fingers right emits negative deltaX (back).
      const direction: TouchpadSwipeDirection = accX < 0 ? "back" : "forward";
      const allowed =
        direction === "back" ? current.canGoBack : current.canGoForward;

      if (!allowed) {
        setIndicator(null);
        return;
      }

      const progress = Math.min(1, Math.abs(accX) / SWIPE_TRIGGER_PX);

      if (
        Math.abs(accX) >= SWIPE_TRIGGER_PX &&
        eventCount >= MIN_EVENTS_TO_TRIGGER
      ) {
        lockedUntilPause = true;
        cooldownUntil = now + POST_TRIGGER_COOLDOWN_MS;
        accX = 0;
        accY = 0;

        setIndicator({ direction, progress: 1, triggered: true });
        if (lingerTimer !== null) clearTimeout(lingerTimer);
        lingerTimer = setTimeout(() => {
          lingerTimer = null;
          setIndicator(null);
        }, INDICATOR_LINGER_MS);

        if (direction === "back") {
          current.goBack();
        } else {
          current.goForward();
        }
        return;
      }

      setIndicator({ direction, progress, triggered: false });
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      if (idleTimer !== null) clearTimeout(idleTimer);
      if (lingerTimer !== null) clearTimeout(lingerTimer);
    };
  }, []);

  return indicator;
}
