import { Innertube, Platform } from "youtubei.js/web";
import { getClientVisitorData } from "../session/visitorSession";
import { InnertubeError } from "./innertubeClient";
import {
  selectBestAudioFormat,
  toResolvedStream,
  type AudioFormat,
  type ResolvedAudioStream,
} from "./innertubeAudioFormats";

interface WebRemixSession {
  visitorData: string;
  innertube: Innertube;
}

let sessionPromise: Promise<WebRemixSession> | null = null;
let evaluatorInstalled = false;

function installPlayerEvaluator(): void {
  if (evaluatorInstalled) return;
  Platform.shim.eval = async (data, env) => {
    const args = [env.n, env.sp, env.sig].map((value) =>
      JSON.stringify(value ?? ""),
    );
    return new Function(
      `${data.output}\nreturn process(${args.join(", ")});`,
    )();
  };
  evaluatorInstalled = true;
}

const WEB_REMIX_ATTEMPT_TIMEOUT_MS = 6_500;

async function createSession(visitorData: string): Promise<WebRemixSession> {
  const innertube = await Innertube.create({
    visitor_data: visitorData,
    user_agent: navigator.userAgent,
    generate_session_locally: true,
    retrieve_player: true,
    fetch: (input, init) => fetch(input, { ...init, credentials: "omit" }),
  });
  return { visitorData, innertube };
}

async function getSession(visitorData: string): Promise<WebRemixSession> {
  const existing = sessionPromise
    ? await sessionPromise.catch(() => null)
    : null;
  if (existing && existing.visitorData === visitorData) return existing;
  sessionPromise = createSession(visitorData);
  sessionPromise.catch(() => {
    sessionPromise = null;
  });
  return sessionPromise;
}

export function resetWebRemixSession(): void {
  sessionPromise = null;
}

export type WebPlayer = NonNullable<Innertube["session"]["player"]>;

export async function getWebPlayer(): Promise<WebPlayer> {
  installPlayerEvaluator();
  const { innertube } = await getSession(await getClientVisitorData());
  const player = innertube.session.player;
  if (!player)
    throw new InnertubeError("YouTube player script is unavailable.", 502);
  return player;
}

async function mintContentPoToken(videoId: string): Promise<string> {
  const mint =
    typeof window === "undefined"
      ? undefined
      : (window.refrainElectron?.mintPoToken ??
        window.refrainElectron?.mintPoToken);
  if (!mint)
    throw new InnertubeError(
      "PO tokens need a newer refrain app version.",
      501,
    );
  return mint(videoId);
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted)
    throw signal.reason ?? new DOMException("Aborted", "AbortError");
}

async function withAttemptTimeout<T>(
  signal: AbortSignal | undefined,
  run: (attemptSignal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timedOut = new InnertubeError("WEB_REMIX attempt timed out.", 504);
  const forward = () =>
    controller.abort(
      signal?.reason ?? new DOMException("Aborted", "AbortError"),
    );
  if (signal?.aborted) forward();
  else signal?.addEventListener("abort", forward, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort(timedOut);
      reject(timedOut);
    }, WEB_REMIX_ATTEMPT_TIMEOUT_MS);
  });
  try {
    return await Promise.race([run(controller.signal), deadline]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forward);
  }
}

export async function resolveWebRemixAudioStream(
  videoId: string,
  options: { signal?: AbortSignal; preferredCodec?: "opus" | "aac" } = {},
): Promise<ResolvedAudioStream> {
  return withAttemptTimeout(options.signal, async (signal) => {
    installPlayerEvaluator();
    const [poToken, { innertube }] = await Promise.all([
      mintContentPoToken(videoId),
      getClientVisitorData().then((visitorData) => getSession(visitorData)),
    ]);
    throwIfAborted(signal);
    const info = await innertube.getBasicInfo(videoId, {
      client: "YTMUSIC",
      po_token: poToken,
    });
    throwIfAborted(signal);
    const status = info.playability_status?.status;
    if (status !== "OK")
      throw new InnertubeError(
        info.playability_status?.reason || `WEB_REMIX: ${status}`,
        403,
      );

    const audioFormats = (info.streaming_data?.adaptive_formats ?? []).filter(
      (format) =>
        format.has_audio &&
        !format.has_video &&
        format.mime_type.startsWith("audio/"),
    );
    const candidates: AudioFormat[] = audioFormats.map((format) => ({
      itag: format.itag,
      url: "",
      mimeType: format.mime_type,
      bitrate: format.bitrate || format.average_bitrate || 0,
      ...(Number(format.content_length) > 0
        ? { contentLength: Number(format.content_length) }
        : {}),
    }));
    const best = selectBestAudioFormat(candidates, options.preferredCodec);
    const source = best
      ? audioFormats.find((format) => format.itag === best.itag)
      : undefined;
    if (!best || !source)
      throw new InnertubeError("WEB_REMIX returned no audio formats.", 502);

    const deciphered = await source.decipher(innertube.session.player);
    throwIfAborted(signal);
    const url = new URL(deciphered);
    url.searchParams.set("pot", poToken);
    return toResolvedStream({ ...best, url: url.toString() });
  });
}
