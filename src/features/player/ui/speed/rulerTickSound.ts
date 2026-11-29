/**
 * Synthesizes a subtle mechanical detent tick using Web Audio API for dial/ruler controls.
 */
const MIN_TICK_INTERVAL_MS = 18;

let sharedCtx: AudioContext | null = null;
let lastTickAtMs = 0;

function getAudioContextCtor(): typeof AudioContext | undefined {
  if (typeof globalThis === "undefined") return undefined;
  const win = globalThis as typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext;
}

function getAudioContext(): AudioContext | null {
  if (sharedCtx && sharedCtx.state !== "closed") {
    return sharedCtx;
  }
  const Ctor = getAudioContextCtor();
  if (!Ctor) return null;
  try {
    sharedCtx = new Ctor();
    return sharedCtx;
  } catch {
    return null;
  }
}

export function playRulerTick(options?: { major?: boolean }): void {
  const nowMs =
    typeof performance !== "undefined" ? performance.now() : Date.now();
  if (nowMs - lastTickAtMs < MIN_TICK_INTERVAL_MS) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  lastTickAtMs = nowMs;

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => undefined);
  }

  try {
    const now = ctx.currentTime;
    const major = Boolean(options?.major);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(major ? 1750 : 1420, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.012);

    gain.gain.setValueAtTime(major ? 0.08 : 0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };

    osc.start(now);
    osc.stop(now + 0.016);
  } catch {
    // Ignore audio synthesis failures in restricted environments.
  }
}

export function _resetRulerTickAudioForTest(): void {
  sharedCtx = null;
  lastTickAtMs = 0;
}
