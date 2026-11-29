import { useCallback, useRef, useSyncExternalStore } from "react";
import { playerEngine, type PlayerState } from "../engine/playerEngine";
import { FLAT_EQ } from "../engine/equalizer";

const EMPTY_STATE: PlayerState = {
  status: "idle",
  queue: [],
  currentIndex: -1,
  currentTrack: null,
  positionMs: 0,
  durationMs: 0,
  volume: 1,
  repeat: "off",
  shuffle: false,
  error: null,
  playbackMode: null,
  playbackContext: null,
  playbackContextCover: null,
  audioQuality: "high",
  miniPlayerStyle: "default",
  accentVariant: "default",
  pauseOnDeviceChange: true,
  autoplaySimilar: true,
  trackDoubleClickBehavior: "play",
  defaultPlaybackContext: "resume",
  fullscreen: false,
  playbackRate: 1,
  pitchSemitones: 0,
  isPitchLinked: true,
  keepSpeedAcrossTracks: true,
  isReverbEnabled: false,
  reverbLevel: 0.35,
  isEqEnabled: false,
  eqGains: FLAT_EQ,
  eqCustomPresets: [],
};

const subscribePlayerEngine = (onStoreChange: () => void) =>
  playerEngine.subscribe(onStoreChange);

export function shallowEqual<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (
    typeof a !== "object" ||
    a === null ||
    typeof b !== "object" ||
    b === null
  ) {
    return false;
  }
  const keysA = Object.keys(a) as Array<keyof T>;
  const keysB = Object.keys(b) as Array<keyof T>;
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (
      !Object.prototype.hasOwnProperty.call(b, key) ||
      !Object.is(a[key], b[key])
    ) {
      return false;
    }
  }
  return true;
}

export function usePlayerState(): PlayerState {
  return useSyncExternalStore(
    subscribePlayerEngine,
    () => playerEngine.getSnapshot(),
    () => EMPTY_STATE,
  );
}

/**
 * Subscribes only to the selected slice of PlayerState so unrelated updates
 * (such as ~4Hz `positionMs` playback ticks) do not trigger re-renders.
 */
export function usePlayerSelector<T>(
  selector: (state: PlayerState) => T,
  isEqual: (a: T, b: T) => boolean = Object.is,
): T {
  const selectorRef = useRef(selector);
  const isEqualRef = useRef(isEqual);
  selectorRef.current = selector;
  isEqualRef.current = isEqual;

  const cacheRef = useRef<{ hasValue: boolean; value: T }>({
    hasValue: false,
    value: undefined as T,
  });

  const getSelectedSnapshot = useCallback(() => {
    const next = selectorRef.current(playerEngine.getSnapshot());
    if (
      cacheRef.current.hasValue &&
      isEqualRef.current(cacheRef.current.value, next)
    ) {
      return cacheRef.current.value;
    }
    cacheRef.current = { hasValue: true, value: next };
    return next;
  }, []);

  const getServerSnapshot = useCallback(
    () => selectorRef.current(EMPTY_STATE),
    [],
  );

  return useSyncExternalStore(
    subscribePlayerEngine,
    getSelectedSnapshot,
    getServerSnapshot,
  );
}
