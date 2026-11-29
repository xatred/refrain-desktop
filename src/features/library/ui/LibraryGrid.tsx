import { useMemo, useState, useCallback } from "react";
import { useStableNavigate } from "@/shared/hooks/useStableNavigate";
import AlbumCard from "@/features/collection/ui/AlbumCard";
import { collectionPreviewState } from "@/features/collection/lib/collectionPreview";
import { prefetchCollection } from "@/features/collection/hooks/useCollection";
import PlaylistCard from "./PlaylistCard";
import SourceBadge from "./SourceBadge";
import CoverImage from "@/features/covers/ui/CoverImage";
import DropdownMenu, { type DropdownMenuItem } from "@/shared/ui/DropdownMenu";
import type {
  LibraryItemViewModel,
  LibraryTab,
  LibraryViewMode,
} from "../types";
import { useTranslation } from "@/languages";
import { useModalStore } from "../store/modalStore";
import {
  AdwDiscIcon,
  AdwArtistIcon,
  AdwTrashIcon,
  AdwMoreIcon,
  AdwPlaylistIcon,
  AdwAddIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { SearchIcon } from "@/features/navigation/ui/WindowControlIcons";

interface LibraryGridProps {
  items: LibraryItemViewModel[];
  loadingMore: boolean;
  hasMore: boolean;
  hasSearchQuery: boolean;
  activeTab: LibraryTab;
  viewMode?: LibraryViewMode;
  sentinelRef: (node: HTMLDivElement | null) => void;
  prependNode?: React.ReactNode;
}

function collectionLink(item: LibraryItemViewModel) {
  const kind =
    item.kind === "album" || item.kind === "playlist" ? item.kind : null;
  if (!kind || !item.href.startsWith("/collection?")) {
    return { state: undefined, prefetch: undefined };
  }
  return {
    state: collectionPreviewState({
      coverUrl: item.imageUrl || undefined,
      title: item.title,
      subtitle: item.subtitle,
    }),
    prefetch: () => prefetchCollection(kind, item.id),
  };
}

function LoadingSkeletonGrid({ circle = false }: { circle?: boolean }) {
  return (
    <div className="flex flex-col gap-[8px]">
      <div
        className={`aspect-square w-full animate-pulse bg-border-alpha-14 ${
          circle ? "rounded-full" : "rounded-control"
        }`}
      />
      <div className="h-[13px] w-[78%] animate-pulse rounded bg-border-alpha-33" />
      <div className="h-[11px] w-[56%] animate-pulse rounded bg-border-alpha-14" />
    </div>
  );
}

function LoadingSkeletonList() {
  return (
    <div className="flex items-center gap-[14px] p-[8px] rounded-lg">
      <div className="h-[48px] w-[48px] shrink-0 animate-pulse rounded-control bg-border-alpha-14" />
      <div className="flex flex-col gap-[6px] flex-1">
        <div className="h-[14px] w-[35%] animate-pulse rounded bg-border-alpha-33" />
        <div className="h-[12px] w-[20%] animate-pulse rounded bg-border-alpha-14" />
      </div>
    </div>
  );
}

export function LibraryGridSkeleton({
  viewMode = "grid",
  count = 12,
}: {
  viewMode?: LibraryViewMode;
  count?: number;
}) {
  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-[4px] pb-[24px] -mx-[8px]">
        {Array.from({ length: count }, (_, index) => (
          <LoadingSkeletonList key={index} />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(165px,1fr))] gap-[24px] pt-[10px] px-[8px] -mx-[8px] pb-[24px]">
      {Array.from({ length: count }, (_, index) => (
        <LoadingSkeletonGrid key={index} />
      ))}
    </div>
  );
}

function useItemMenuItems(item: LibraryItemViewModel): DropdownMenuItem[] {
  const { t } = useTranslation();
  return useMemo(() => {
    if (item.source) return [];
    const entityType =
      item.kind === "artist"
        ? "artist"
        : item.kind === "album"
          ? "album"
          : "playlist";
    return [
      {
        id: "remove-from-library",
        label: t("common.remove_from_library"),
        icon: <AdwTrashIcon size={15} />,
        danger: true,
        onClick: () => {
          useModalStore.getState().openRemoveFromLibrary({
            id: item.id,
            title: item.title,
            coverUrl: item.imageUrl,
            type: entityType,
            subtitle: item.subtitle,
            isOwned:
              item.isOwned ??
              (item.kind === "playlist"
                ? item.href.startsWith("/library/playlist")
                : false),
          });
        },
      },
    ];
  }, [
    item.id,
    item.title,
    item.imageUrl,
    item.subtitle,
    item.kind,
    item.isOwned,
    item.source,
    item.href,
    t,
  ]);
}

function LibraryItemCard({ item }: { item: LibraryItemViewModel }) {
  const menuItems = useItemMenuItems(item);
  const link = collectionLink(item);

  if (item.kind === "album") {
    return (
      <AlbumCard
        id={item.id}
        title={item.title}
        coverUrl={item.imageUrl}
        trackCount={item.trackCount}
        subtitle={item.source ? item.subtitle : undefined}
        badge={<SourceBadge source={item.source} />}
        menuItems={menuItems}
      />
    );
  }

  return (
    <PlaylistCard
      title={item.title}
      author={item.subtitle}
      imageUrl={item.imageUrl}
      coverUrls={item.coverUrls}
      variant={item.kind === "artist" ? "artist" : "playlist"}
      href={item.href}
      linkState={link.state}
      onPointerDown={link.prefetch}
      badge={<SourceBadge source={item.source} />}
      menuItems={menuItems}
    />
  );
}

function LibraryItemRow({ item }: { item: LibraryItemViewModel }) {
  const menuItems = useItemMenuItems(item);
  const link = collectionLink(item);
  const navigate = useStableNavigate();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (menuItems.length === 0) return;
      e.preventDefault();
      e.stopPropagation();
      setMenuPosition({ x: e.clientX, y: e.clientY });
      setMenuOpen(true);
    },
    [menuItems],
  );

  return (
    <div
      onContextMenu={handleContextMenu}
      onPointerDown={link.prefetch}
      onClick={() => navigate(item.href, link.state)}
      className="w-full flex items-center justify-between rounded-control p-[8px] outline-none transition-colors duration-150 ease-out cursor-pointer hover:bg-border-alpha-14 select-none"
    >
      <div className="flex items-center gap-[16px] min-w-0">
        <div
          className={`relative h-[48px] w-[48px] shrink-0 overflow-hidden bg-border-alpha-14 ${
            item.kind === "artist" ? "rounded-full" : "rounded-control"
          }`}
        >
          <div className="absolute inset-0 flex items-center justify-center text-text-tertiary">
            {item.kind === "artist" ? (
              <AdwArtistIcon size={20} />
            ) : item.kind === "album" ? (
              <AdwDiscIcon size={20} />
            ) : (
              <AdwPlaylistIcon size={20} />
            )}
          </div>
          {item.imageUrl ? (
            <CoverImage
              src={item.imageUrl}
              alt={item.title}
              fill
              sizes="48px"
              className="object-cover pointer-events-none"
              unoptimized
            />
          ) : null}
        </div>

        <div className="min-w-0 flex flex-col gap-[2px]">
          <h3
            className="m-0 max-w-[min(52vw,560px)] overflow-hidden text-ellipsis whitespace-nowrap text-[16px] leading-[1.2] text-text-primary"
            style={{
              fontWeight: 400,
            }}
            title={item.title}
          >
            {item.title}
          </h3>
          <p
            className="m-0 flex min-w-0 items-center text-title leading-[1.2] overflow-hidden text-text-secondary"
            style={{
              fontWeight: 350,
            }}
          >
            <span className="flex min-w-0 items-center gap-[6px]">
              <SourceBadge source={item.source} size="md" />
              <span className="truncate">{item.subtitle}</span>
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center shrink-0 ml-[16px] gap-[16px]">
        {item.trackCount !== undefined && (
          <span
            className="text-label text-text-tertiary"
            style={{
              fontWeight: 400,
            }}
          >
            {item.trackCount === 1
              ? `1 ${t("library.track")}`
              : `${item.trackCount.toLocaleString()} ${t("library.tracks")}`}
          </span>
        )}

        {menuItems.length > 0 && (
          <DropdownMenu
            trigger={
              <button
                type="button"
                aria-label={t("common.more_options")}
                className="rounded-control bg-transparent border-0 p-0 text-text-primary transition-all duration-200 active:scale-[0.96] flex items-center justify-center cursor-pointer opacity-70 hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuPosition(null);
                  setMenuOpen(!menuOpen);
                }}
              >
                <AdwMoreIcon size={18} />
              </button>
            }
            items={menuItems}
            open={menuOpen}
            onOpenChange={setMenuOpen}
            position={menuPosition}
            align="end"
          />
        )}
      </div>
    </div>
  );
}

function EmptyLibraryState({
  activeTab,
  hasSearchQuery,
}: {
  activeTab: LibraryTab;
  hasSearchQuery: boolean;
}) {
  const { t } = useTranslation();

  if (hasSearchQuery) {
    return (
      <div className="flex-1 flex min-h-[460px] flex-col items-center justify-center gap-3 text-center px-5 py-12 my-auto">
        <div className="size-16 rounded-full bg-black/5 dark:bg-white/[0.06] border border-border-primary/40 flex items-center justify-center text-text-tertiary">
          <SearchIcon size={24} />
        </div>
        <div className="flex flex-col gap-1 max-w-[340px]">
          <h3 className="m-0 text-[17px] font-[600] text-text-primary">
            {t("common.no_results")}
          </h3>
          <p className="m-0 text-[13px] text-text-secondary leading-relaxed">
            {t("common.try_another_search_clear")}
          </p>
        </div>
      </div>
    );
  }

  if (activeTab === "playlists" || activeTab === "all") {
    return (
      <div className="flex-1 flex min-h-[460px] flex-col items-center justify-center gap-3 text-center px-5 py-12 my-auto">
        <div className="size-16 rounded-full bg-black/5 dark:bg-white/[0.06] border border-border-primary/40 flex items-center justify-center text-text-tertiary">
          <AdwPlaylistIcon size={28} />
        </div>
        <div className="flex flex-col gap-1 max-w-[360px]">
          <h3 className="m-0 text-[18px] font-[600] text-text-primary">
            {t("library.no_playlists_title")}
          </h3>
          <p className="m-0 text-[13px] text-text-secondary leading-relaxed">
            {t("library.no_playlists_desc")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => useModalStore.getState().openCreatePlaylist()}
          className="inline-flex items-center gap-2 h-[36px] rounded-full px-5 text-[13px] font-[600] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white active:scale-95 transition-all border-0 cursor-pointer mt-1 shadow-xs"
        >
          <AdwAddIcon size={16} />
          <span>{t("library.create_playlist")}</span>
        </button>
      </div>
    );
  }

  if (activeTab === "albums") {
    return (
      <div className="flex-1 flex min-h-[460px] flex-col items-center justify-center gap-3 text-center px-5 py-12 my-auto">
        <div className="size-16 rounded-full bg-black/5 dark:bg-white/[0.06] border border-border-primary/40 flex items-center justify-center text-text-tertiary">
          <AdwDiscIcon className="size-8" />
        </div>
        <div className="flex flex-col gap-1 max-w-[360px]">
          <h3 className="m-0 text-[18px] font-[600] text-text-primary">
            {t("library.no_albums_title")}
          </h3>
          <p className="m-0 text-[13px] text-text-secondary leading-relaxed">
            {t("library.no_albums_desc")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => useModalStore.getState().openSearch()}
          className="inline-flex items-center gap-2 h-[36px] rounded-full px-5 text-[13px] font-[600] bg-black/5 dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/[0.14] active:scale-95 border border-border-primary/50 text-text-primary transition-all cursor-pointer mt-1"
        >
          <SearchIcon size={15} />
          <span>{t("library.search_music")}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex min-h-[460px] flex-col items-center justify-center gap-3 text-center px-5 py-12 my-auto">
      <div className="size-16 rounded-full bg-black/5 dark:bg-white/[0.06] border border-border-primary/40 flex items-center justify-center text-text-tertiary">
        <AdwArtistIcon className="size-8" />
      </div>
      <div className="flex flex-col gap-1 max-w-[360px]">
        <h3 className="m-0 text-[18px] font-[600] text-text-primary">
          {t("library.no_artists_title")}
        </h3>
        <p className="m-0 text-[13px] text-text-secondary leading-relaxed">
          {t("library.no_artists_desc")}
        </p>
      </div>
      <button
        type="button"
        onClick={() => useModalStore.getState().openSearch()}
        className="inline-flex items-center gap-2 h-[36px] rounded-full px-5 text-[13px] font-[600] bg-black/5 dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/[0.14] active:scale-95 border border-border-primary/50 text-text-primary transition-all cursor-pointer mt-1"
      >
        <SearchIcon size={15} />
        <span>{t("library.search_music")}</span>
      </button>
    </div>
  );
}

interface LibraryGridProps {
  items: LibraryItemViewModel[];
  loadingMore: boolean;
  hasMore: boolean;
  hasSearchQuery: boolean;
  activeTab: LibraryTab;
  viewMode?: LibraryViewMode;
  sentinelRef: (node: HTMLDivElement | null) => void;
  prependNode?: React.ReactNode;
  prependNodes?: React.ReactNode[];
}

export default function LibraryGrid({
  items,
  loadingMore,
  hasMore,
  hasSearchQuery,
  activeTab,
  viewMode = "grid",
  sentinelRef,
  prependNode,
  prependNodes,
}: LibraryGridProps) {
  const prepends = useMemo(() => {
    if (prependNodes && prependNodes.length > 0) return prependNodes;
    if (prependNode) return [prependNode];
    return [];
  }, [prependNode, prependNodes]);

  if (items.length === 0 && prepends.length === 0) {
    return (
      <EmptyLibraryState
        activeTab={activeTab}
        hasSearchQuery={hasSearchQuery}
      />
    );
  }

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-[4px] pb-[24px] -mx-[8px]">
        {prepends.map((node, index) => (
          <div key={`prepend-${index}`} className="w-full">
            {node}
          </div>
        ))}
        {items.map((item) => (
          <LibraryItemRow key={`${item.kind}:${item.id}`} item={item} />
        ))}

        {loadingMore
          ? Array.from({ length: 4 }, (_, index) => (
              <LoadingSkeletonList key={`loader-${index}`} />
            ))
          : null}

        {hasMore ? <div ref={sentinelRef} className="h-[2px] w-full" /> : null}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(165px,1fr))] gap-[24px] pt-[10px] px-[8px] -mx-[8px] pb-[24px]">
      {prepends.map((node, index) => (
        <div
          key={`prepend-${index}`}
          className="w-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          {node}
        </div>
      ))}
      {items.map((item) => (
        <div
          key={`${item.kind}:${item.id}`}
          className="w-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <LibraryItemCard item={item} />
        </div>
      ))}

      {loadingMore
        ? Array.from({ length: 6 }, (_, index) => (
            <div key={`loader-${index}`} className="w-full">
              <LoadingSkeletonGrid circle={items[index]?.kind === "artist"} />
            </div>
          ))
        : null}

      {hasMore ? <div ref={sentinelRef} className="h-[2px] w-full" /> : null}
    </div>
  );
}
