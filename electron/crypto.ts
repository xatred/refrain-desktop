import crypto from "node:crypto";

export interface SignRequestInput {
  method: string;
  path: string;
  body?: string | null;
  timestamp?: number;
}

export interface SignedRequestHeaders {
  signature: string;
  timestamp: number;
  nonce: string;
}

// maintains clock delta between client and server (ms)
let serverTimeOffsetMs = 0;

export function setServerTimeOffset(offsetMs: number): void {
  if (Number.isFinite(offsetMs)) {
    serverTimeOffsetMs = offsetMs;
  }
}

// parses date header from server response and calculates clock delta
export function syncServerTime(dateHeaderOrMs: string | number | Date): number {
  const serverMs =
    typeof dateHeaderOrMs === "number"
      ? dateHeaderOrMs
      : typeof dateHeaderOrMs === "string"
        ? Date.parse(dateHeaderOrMs)
        : dateHeaderOrMs.getTime();

  if (!Number.isNaN(serverMs) && serverMs > 0) {
    serverTimeOffsetMs = serverMs - Date.now();
  }
  return serverTimeOffsetMs;
}

export function getServerTimeOffset(): number {
  return serverTimeOffsetMs;
}

export function getAdjustedTimestamp(): number {
  return Math.floor((Date.now() + serverTimeOffsetMs) / 1000);
}

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString("hex");
let devSigningSecret: string | undefined;

export function setDevSigningSecret(secret: string | undefined): void {
  devSigningSecret = secret?.trim() || undefined;
}

function activeSecret(): string {
  return devSigningSecret || EPHEMERAL_FALLBACK_KEY;
}

export function signWithSecret(
  secret: string,
  method: string,
  path: string,
  body: string,
  timestamp: number,
  nonce: string,
): string {
  const bodySha256 = crypto.createHash("sha256").update(body).digest("hex");
  const canonical = `${method.toUpperCase().trim()}\n${path.split("?")[0].trim()}\n${timestamp}\n${nonce}\n${bodySha256}`;
  return crypto
    .createHmac("sha256", secret)
    .update(canonical)
    .digest("base64url");
}

export function signCoverUrl(payload: string): string {
  return crypto
    .createHmac("sha256", activeSecret())
    .update(payload)
    .digest("base64url");
}

export function signRequest(input: SignRequestInput): SignedRequestHeaders {
  const timestamp = input.timestamp ?? getAdjustedTimestamp();
  const nonce = crypto.randomBytes(8).toString("hex");
  const signature = signWithSecret(
    activeSecret(),
    input.method,
    input.path,
    input.body ?? "",
    timestamp,
    nonce,
  );

  return {
    signature,
    timestamp,
    nonce,
  };
}

export function signMonitorRequest(
  input: SignRequestInput,
): SignedRequestHeaders {
  return signRequest(input);
}

export function signRawPayload(payload: Buffer | Uint8Array): string {
  return crypto
    .createHmac("sha256", activeSecret())
    .update(payload)
    .digest("base64url");
}
