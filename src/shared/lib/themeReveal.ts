import { flushSync } from "react-dom";

const BASE_DURATION_MS = 480;
const MAX_DURATION_MS = 640;
const BASE_REVEAL_RADIUS_PX = 900;
const REVEAL_EASING = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

export interface RevealOrigin {
  x: number;
  y: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

let activeTransition: ViewTransition | null = null;

function prefersReducedMotion(): boolean {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
}

function currentViewportSize(): ViewportSize {
  return {
    width: Math.max(
      window.innerWidth,
      document.documentElement?.clientWidth ?? 0,
    ),
    height: Math.max(
      window.innerHeight,
      document.documentElement?.clientHeight ?? 0,
    ),
  };
}

export function revealRadius(
  { x, y }: RevealOrigin,
  viewport: ViewportSize = currentViewportSize(),
): number {
  const maxDx = Math.max(Math.abs(x), Math.abs(viewport.width - x));
  const maxDy = Math.max(Math.abs(y), Math.abs(viewport.height - y));
  return Math.ceil(Math.hypot(maxDx, maxDy)) + 2;
}

export function revealDurationMs(radius: number): number {
  if (!Number.isFinite(radius) || radius <= 0) return BASE_DURATION_MS;
  const scaled = BASE_DURATION_MS * Math.sqrt(radius / BASE_REVEAL_RADIUS_PX);
  return Math.round(
    Math.min(MAX_DURATION_MS, Math.max(BASE_DURATION_MS, scaled)),
  );
}

export function revealOriginFromEvent(event: {
  clientX: number;
  clientY: number;
  detail?: number;
  currentTarget?: { getBoundingClientRect: () => DOMRect };
}): RevealOrigin {
  if (
    (event.detail === 0 || (event.clientX === 0 && event.clientY === 0)) &&
    event.currentTarget
  ) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }
  return { x: event.clientX, y: event.clientY };
}

export function revealRadiusPercent(
  origin: RevealOrigin,
  viewport: ViewportSize = currentViewportSize(),
): number {
  const refLength = Math.hypot(viewport.width, viewport.height) / Math.SQRT2;
  if (!Number.isFinite(refLength) || refLength <= 0) return 100;
  return (revealRadius(origin, viewport) / refLength) * 100;
}

export function revealOriginPercent(
  origin: RevealOrigin,
  viewport: ViewportSize = currentViewportSize(),
): RevealOrigin {
  return {
    x: viewport.width > 0 ? (origin.x / viewport.width) * 100 : 50,
    y: viewport.height > 0 ? (origin.y / viewport.height) * 100 : 50,
  };
}

export function revealThemeChange(
  apply: () => void,
  origin: RevealOrigin,
): void {
  if (
    typeof document.startViewTransition !== "function" ||
    prefersReducedMotion()
  ) {
    apply();
    return;
  }

  activeTransition?.skipTransition?.();

  const viewport = currentViewportSize();
  const radius = revealRadius(origin, viewport);
  const radiusPct = revealRadiusPercent(origin, viewport);
  const originPct = revealOriginPercent(origin, viewport);
  const duration = revealDurationMs(radius);

  const transition = document.startViewTransition(() => {
    flushSync(apply);
  });
  activeTransition = transition;
  void transition.finished?.finally(() => {
    if (activeTransition === transition) {
      activeTransition = null;
    }
  });

  const at = `${originPct.x.toFixed(3)}% ${originPct.y.toFixed(3)}%`;

  void transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0% at ${at})`,
            `circle(${radiusPct.toFixed(2)}% at ${at})`,
          ],
        },
        {
          duration,
          easing: REVEAL_EASING,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => undefined);
}
