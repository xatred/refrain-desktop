import type { ConnectionProbe } from "./classify";

export async function probeConnection(): Promise<ConnectionProbe> {
  const deviceOnline =
    typeof navigator === "undefined" ? true : navigator.onLine;
  const bridge =
    typeof window !== "undefined" ? window.refrainElectron?.probeNetwork : null;
  const net = bridge ? await bridge().catch(() => null) : null;
  const isOnline = deviceOnline && (net ? net.internet !== false : true);

  return {
    deviceOnline,
    api: { ok: isOnline, status: isOnline ? 200 : 0 },
    internet: net ? net.internet : deviceOnline,
    youtube: net ? net.youtube : true,
    youtubeFailure: net?.youtubeFailure ?? null,
    country: net?.country ?? null,
  };
}
