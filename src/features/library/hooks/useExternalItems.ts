import { useEffect } from "react";
import { api, mediaUrl, toMaxQualityAvatarUrl } from "@/shared/api";
import {
  freshFor,
  revalidateResource,
  useCachedResource,
} from "@/shared/cache/useCachedResource";
import { invalidateScreenCacheByPrefix } from "@/shared/cache/screenCache";
import { useSessionOwner } from "@/features/home/hooks/sessionAwareLoad";
import type { LibraryItemViewModel } from "../types";

export type EntityType = "album" | "artist" | "playlist";

const EMPTY_ITEMS: LibraryItemViewModel[] = [];
const SAVED_ITEMS_POLICY = { isFresh: freshFor(5 * 60_000) };

async function loadSavedItems(
  type: EntityType,
): Promise<LibraryItemViewModel[]> {
  const collectionType =
    type === "album" ? "albums" : type === "artist" ? "artists" : "playlists";
  try {
    const response = await api.listSavedCollections(collectionType);
    const rawItems = (response?.items ?? []) as any[];
    const items: LibraryItemViewModel[] = [];

    for (const entry of rawItems) {
      if (!entry) continue;
      const value =
        entry[type] && typeof entry[type] === "object" ? entry[type] : entry;
      if (!value || typeof value !== "object") continue;

      const id = value.id || entry.id;
      if (!id) continue;
      if (
        type === "artist" &&
        typeof id === "string" &&
        id.startsWith("artist_")
      ) {
        continue;
      }

      const rawCover =
        typeof value.cover === "string"
          ? value.cover
          : value.cover?.url
            ? mediaUrl(value.cover.url)
            : value.coverUrl || value.imageUrl || entry.coverUrl || "";
      const cover =
        type === "artist" ? toMaxQualityAvatarUrl(rawCover, 512) : rawCover;

      const title =
        type === "artist"
          ? value.name || value.title || "Исполнитель"
          : value.title ||
            value.name ||
            (type === "album" ? "Альбом" : "Плейлист");

      const trackCount = value.trackCount ?? entry.trackCount;

      let subtitle = "";
      if (type === "artist") {
        subtitle = value.subscribers || "Исполнитель";
      } else if (type === "playlist") {
        subtitle =
          value.author ||
          value.creator ||
          (trackCount ? `${trackCount} треков` : "Плейлист");
      } else {
        subtitle =
          [
            value.year,
            value.artists || value.artist,
            trackCount ? `${trackCount} треков` : undefined,
          ]
            .filter(Boolean)
            .join(" • ") || "Альбом";
      }

      items.push({
        id,
        title,
        subtitle,
        imageUrl: cover,
        kind: type,
        href:
          type === "artist"
            ? `/artist?id=${encodeURIComponent(id)}`
            : type === "playlist"
              ? `/collection?type=playlist&id=${encodeURIComponent(id)}`
              : `/collection?type=album&id=${encodeURIComponent(id)}`,
        addedAt: entry.savedAt || value.savedAt || new Date().toISOString(),
        trackCount,
        isOwned: false,
      });
    }

    return items;
  } catch (err) {
    console.error(`Failed to load saved ${type} items:`, err);
    return [];
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("library:changed", () => {
    invalidateScreenCacheByPrefix("library:saved:");
  });
}

export function useExternalItems(type: EntityType) {
  const owner = useSessionOwner();
  const key = `library:saved:${type}:${owner}`;
  const { data, isLoading } = useCachedResource(
    key,
    () => loadSavedItems(type),
    SAVED_ITEMS_POLICY,
  );

  useEffect(() => {
    const refresh = () =>
      void revalidateResource(key, () => loadSavedItems(type), { force: true });
    window.addEventListener("library:changed", refresh);
    return () => window.removeEventListener("library:changed", refresh);
  }, [key, type]);

  return { data: data ?? EMPTY_ITEMS, isLoading };
}
