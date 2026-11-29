export interface EdgeKeyAnswer {
  key: string;
  rotatesAt: string;
}

type FetchEdgeKey = () => Promise<EdgeKeyAnswer>;

const MAX_DELAY_MS = 10 * 60_000;
const MIN_DELAY_MS = 60_000;
const EARLY_MS = 2 * 60_000;
const RETRY_MS = 10 * 60_000;

let held: string | null = null;

function hand(key: string | null): void {
  held = key;
  if (typeof window !== "undefined") window.refrainElectron?.setEdgeKey?.(key);
}

export function nextRefreshDelay(rotatesAt: string, now = Date.now()): number {
  const at = Date.parse(rotatesAt);
  if (Number.isNaN(at)) return RETRY_MS;
  return Math.min(MAX_DELAY_MS, Math.max(MIN_DELAY_MS, at - now - EARLY_MS));
}

export function refreshEdgeKey(): Promise<boolean> {
  return Promise.resolve(false);
}

export function heldEdgeKey(): string | null {
  return held;
}

export function initEdgeKey(_fetchEdgeKey: FetchEdgeKey): () => void {
  const onAuthChange = () => void refreshEdgeKey();
  window.addEventListener("auth:changed", onAuthChange);
  void refreshEdgeKey();
  return () => {
    window.removeEventListener("auth:changed", onAuthChange);
    hand(null);
  };
}
