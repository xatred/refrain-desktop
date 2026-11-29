// base url of the share-link redirector (local testing: http://localhost:1193)
export const SHARE_BASE_URL = "https://music.youtube.com";

export type ShareEntityType = "artist" | "album" | "playlist" | "track";

export function buildShareUrl(type: ShareEntityType, id: string): string {
  if (type === "track") {
    return `https://music.youtube.com/watch?v=${encodeURIComponent(id)}`;
  }
  if (type === "album" || type === "playlist") {
    return `https://music.youtube.com/playlist?list=${encodeURIComponent(id)}`;
  }
  if (type === "artist") {
    return `https://music.youtube.com/channel/${encodeURIComponent(id)}`;
  }
  return `https://music.youtube.com/watch?v=${encodeURIComponent(id)}`;
}
