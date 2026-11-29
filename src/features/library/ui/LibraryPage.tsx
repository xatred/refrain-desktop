import { useSearchParams } from "react-router-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LibraryControls from "./LibraryControls";
import LibraryGrid, { LibraryGridSkeleton } from "./LibraryGrid";
import type {
  LibraryItemViewModel,
  LibraryTab,
  LibraryViewMode,
} from "../types";
import {
  getRememberedLibrarySection,
  isValidOnlineLibrarySection,
  rememberLibrarySection,
  type OnlineLibrarySection,
} from "../lib/librarySectionMemory";
import SavedLikesPage from "../saved/ui/SavedLikesPage";
import CachedTracksPage from "../cached/ui/CachedTracksPage";
import LocalTracksPage from "../local/ui/LocalTracksPage";
import {
  usePlaylistsList,
  useExternalItems,
  useLikedTrackCount,
  useYoutubeLibraryItems,
} from "../hooks";
import { useTranslation } from "@/languages";
import { useModalStore } from "../store/modalStore";
import { useImportStore } from "../store/importStore";
import ImportingPlaylistCard from "./ImportingPlaylistCard";
import OfflineMixCard from "./OfflineMixCard";
import { LocalFilesCard } from "../local";
import { useLocalTracks } from "../local/hooks/useLocalTracks";
import { CachedSongsCard, useCachedTracksStore } from "../cached";
import { useOfflineModeStore } from "@/features/connectivity";
import { goOnline } from "@/features/connectivity/engine/offlineController";
import { useSavedTracks } from "../saved/hooks/useSavedTracks";
import { preloadCoverArt } from "@/features/covers/lib/coverArt";
import {
  AdwHeartIcon,
  AdwDownloadIcon,
  AdwFolderMusicIcon,
  AdwPlaylistIcon,
  AdwDiscIcon,
  AdwArtistIcon,
  AdwWifiOffIcon,
  AdwGridIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import {
  NavigationSidebar,
  SidebarDivider,
  SidebarHeader,
  SidebarNavItem,
  SidebarSectionLabel,
} from "@/shared/ui";

const PAGE_SIZE = 24;

interface TabState {
  query: string;
  visibleCount: number;
  loadingMore: boolean;
}

type LibraryState = Record<LibraryTab, TabState>;

const initialTabState: TabState = {
  query: "",
  visibleCount: PAGE_SIZE,
  loadingMore: false,
};

const initialState: LibraryState = {
  all: { ...initialTabState },
  playlists: { ...initialTabState },
  albums: { ...initialTabState },
  artists: { ...initialTabState },
};

function sortByRecent(items: LibraryItemViewModel[]) {
  const sorted = [...items];
  sorted.sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  );
  return sorted;
}

function LikesPlaylistCard({
  count,
  isLoading,
  onClick,
  viewMode = "grid",
}: {
  count?: number;
  isLoading?: boolean;
  onClick: () => void;
  viewMode?: LibraryViewMode;
}) {
  const { t } = useTranslation();

  if (viewMode === "list") {
    return (
      <div
        onClick={onClick}
        className="w-full flex items-center justify-between rounded-xl p-2.5 transition-colors cursor-pointer hover:bg-black/5 dark:hover:bg-white/[0.05] select-none border border-transparent hover:border-border-primary/50"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative h-[48px] w-[48px] shrink-0 overflow-hidden rounded-[10px] bg-fill-subtle border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center shadow-xs">
            <AdwHeartIcon filled className="w-5 h-5 text-text-primary" />
          </div>

          <div className="min-w-0 flex flex-col gap-0.5">
            <span className="m-0 max-w-[min(52vw,560px)] overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-semibold text-text-primary">
              {t("library.liked_songs") || "Понравившиеся"}
            </span>
            <span className="m-0 flex min-w-0 items-center text-[12.5px] text-text-secondary">
              {isLoading || count === undefined ? (
                <span className="h-[12px] w-[60px] animate-pulse rounded bg-black/10 dark:bg-white/10 inline-block" />
              ) : (
                t("common.songs", { count })
              )}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="group/card flex flex-col cursor-pointer select-none transition-transform duration-200 hover:scale-[1.03] origin-center"
      draggable={false}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-fill-subtle border border-black/[0.06] dark:border-white/[0.08] shadow-xs group-hover/card:shadow-md transition-shadow flex items-center justify-center">
        <AdwHeartIcon
          filled
          className="w-14 h-14 text-text-primary drop-shadow-sm"
        />
      </div>
      <div className="flex flex-col mt-2">
        <span className="truncate text-[13px] font-bold text-text-primary group-hover/card:text-text-primary">
          {t("library.liked_songs") || "Понравившиеся"}
        </span>
        <span className="truncate text-[12px] text-text-secondary mt-0.5">
          {isLoading || count === undefined ? (
            <span className="h-[12px] w-[56%] animate-pulse rounded bg-black/10 dark:bg-white/10 inline-block" />
          ) : (
            t("common.songs", { count })
          )}
        </span>
      </div>
    </div>
  );
}

type LibrarySection = OnlineLibrarySection;

function resolveInitialSection(viewParam: string | null): LibrarySection {
  if (isValidOnlineLibrarySection(viewParam)) {
    return viewParam;
  }
  return getRememberedLibrarySection() ?? "likes";
}

function OnlineLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get("view") as LibrarySection | null;

  const [activeSection, setActiveSection] = useState<LibrarySection>(() =>
    resolveInitialSection(viewParam),
  );

  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<LibraryTab>(() => {
    const initial = resolveInitialSection(viewParam);
    if (["all", "playlists", "albums", "artists"].includes(initial)) {
      return initial as LibraryTab;
    }
    return "all";
  });

  useEffect(() => {
    const resolved = resolveInitialSection(viewParam);
    if (isValidOnlineLibrarySection(viewParam)) {
      rememberLibrarySection(viewParam);
    }
    setActiveSection(resolved);
    if (["all", "playlists", "albums", "artists"].includes(resolved)) {
      setActiveTab(resolved as LibraryTab);
    }
  }, [viewParam]);

  const selectSection = (section: LibrarySection) => {
    rememberLibrarySection(section);
    setActiveSection(section);
    setSearchParams({ view: section });
    if (["all", "playlists", "albums", "artists"].includes(section)) {
      setActiveTab(section as LibraryTab);
    }
  };

  const [stateByTab, setStateByTab] = useState<LibraryState>(initialState);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [viewMode, setViewMode] = useState<LibraryViewMode>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("refrain_library_view_mode");
      if (saved === "grid" || saved === "list") {
        return saved;
      }
    }
    return "grid";
  });

  const handleViewModeChange = useCallback((newMode: LibraryViewMode) => {
    setViewMode(newMode);
    localStorage.setItem("refrain_library_view_mode", newMode);
  }, []);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const activeState = stateByTab[activeTab];
  const hasSearchQuery = activeState.query.trim().length > 0;

  const {
    data: playlistsData,
    error: playlistsError,
    isLoading: playlistsLoading,
  } = usePlaylistsList();

  const { data: albumItems = [], isLoading: albumsLoading } =
    useExternalItems("album");
  const { data: artistItems = [], isLoading: artistsLoading } =
    useExternalItems("artist");

  const {
    data: externalPlaylistItems = [],
    isLoading: externalPlaylistsLoading,
  } = useExternalItems("playlist");
  const youtubeItems = useYoutubeLibraryItems();
  const youtubePlaylistItems = useMemo(
    () => youtubeItems.filter((item) => item.kind === "playlist"),
    [youtubeItems],
  );
  const youtubeAlbumItems = useMemo(
    () => youtubeItems.filter((item) => item.kind === "album"),
    [youtubeItems],
  );
  const cachedItems = useCachedTracksStore((state) => state.items);
  const cachedLoaded = useCachedTracksStore((state) => state.loaded);
  const loadCached = useCachedTracksStore((state) => state.load);
  const showCachedSongs = useCachedTracksStore((state) => state.visibleOnline);
  const { tracks: localTracks, isLoading: localLoading } = useLocalTracks();

  useEffect(() => {
    void loadCached();
  }, [loadCached]);

  const { data: likedCount, isLoading: likedCountLoading } =
    useLikedTrackCount();
  const openCreatePlaylist = useModalStore((state) => state.openCreatePlaylist);

  const playlistItems: LibraryItemViewModel[] = useMemo(() => {
    if (!playlistsData) return [];
    const list = playlistsData.playlists ?? [];
    return list.map((playlist) => ({
      id: playlist.id,
      title: playlist.title,
      subtitle: t("common.tracks", { count: playlist.trackCount }),
      imageUrl: playlist.coverUrl || "",
      coverUrls: playlist.coverUrls,
      kind: "playlist" as const,
      isOwned: true,
      href: `/library/playlist?id=${encodeURIComponent(playlist.id)}`,
      addedAt:
        playlist.updatedAt || playlist.createdAt || new Date().toISOString(),
    }));
  }, [playlistsData, t]);

  useEffect(() => {
    const urls: string[] = [];
    for (const item of artistItems) {
      if (item.imageUrl) urls.push(item.imageUrl);
    }
    for (const item of albumItems) {
      if (item.imageUrl) urls.push(item.imageUrl);
    }
    for (const item of playlistItems) {
      const cover = item.coverUrls?.[0] || item.imageUrl;
      if (cover) urls.push(cover);
    }
    for (const item of externalPlaylistItems) {
      if (item.imageUrl) urls.push(item.imageUrl);
    }
    for (const url of urls.slice(0, 48)) {
      void preloadCoverArt(url);
    }
  }, [artistItems, albumItems, playlistItems, externalPlaylistItems]);

  const initialLoading =
    playlistsLoading ||
    albumsLoading ||
    artistsLoading ||
    externalPlaylistsLoading;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab") as LibraryTab | null;
    if (tab && ["all", "playlists", "albums", "artists"].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);

  const filteredItems = useMemo(() => {
    let source: LibraryItemViewModel[];
    if (activeTab === "all") {
      source = [
        ...playlistItems,
        ...externalPlaylistItems,
        ...youtubePlaylistItems,
        ...albumItems,
        ...youtubeAlbumItems,
        ...artistItems,
      ];
    } else if (activeTab === "playlists") {
      source = [
        ...playlistItems,
        ...externalPlaylistItems,
        ...youtubePlaylistItems,
      ];
    } else if (activeTab === "albums") {
      source = [...albumItems, ...youtubeAlbumItems];
    } else if (activeTab === "artists") {
      source = artistItems;
    } else {
      return [];
    }
    const filtered =
      debouncedQuery.length === 0
        ? source
        : source.filter((item) => {
            const haystack = `${item.title} ${item.subtitle}`.toLowerCase();
            return haystack.includes(debouncedQuery);
          });

    return sortByRecent(filtered);
  }, [
    activeTab,
    debouncedQuery,
    playlistItems,
    externalPlaylistItems,
    youtubePlaylistItems,
    albumItems,
    youtubeAlbumItems,
    artistItems,
  ]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, activeState.visibleCount),
    [activeState.visibleCount, filteredItems],
  );

  const hasMore = activeState.visibleCount < filteredItems.length;

  const setActiveTabState = useCallback(
    (update: Partial<TabState>) => {
      setStateByTab((prev) => ({
        ...prev,
        [activeTab]: { ...prev[activeTab], ...update },
      }));
    },
    [activeTab],
  );

  const loadMore = useCallback(() => {
    if (!hasMore || activeState.loadingMore) {
      return;
    }

    setActiveTabState({ loadingMore: true });
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setStateByTab((prev) => ({
        ...prev,
        [activeTab]: {
          ...prev[activeTab],
          visibleCount: Math.min(
            prev[activeTab].visibleCount + PAGE_SIZE,
            filteredItems.length,
          ),
          loadingMore: false,
        },
      }));
    }, 190);
  }, [
    activeState.loadingMore,
    activeTab,
    filteredItems.length,
    hasMore,
    setActiveTabState,
  ]);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      if (!node || !hasMore || activeState.loadingMore) {
        return;
      }

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            loadMore();
          }
        },
        { rootMargin: "900px 0px" },
      );
      observerRef.current.observe(node);
    },
    [activeState.loadingMore, hasMore, loadMore],
  );

  useEffect(() => {
    const normalized = activeState.query.trim().toLowerCase();
    const timer = window.setTimeout(
      () => {
        setDebouncedQuery(normalized.length === 0 ? "" : normalized);
      },
      normalized.length === 0 ? 0 : 220,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeState.query]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  const importJob = useImportStore((state) => state.job);
  const showsPlaylists = activeTab === "playlists" || activeTab === "all";
  const isImporting =
    Boolean(importJob) &&
    (importJob?.status === "queued" ||
      importJob?.status === "running" ||
      importJob?.status === "finalizing" ||
      importJob?.status === "awaiting_decision");

  const tabTitles: Record<LibraryTab, string> = {
    all: t("library.tab_all") || "Все",
    playlists: t("library.tab_playlists") || "Плейлисты",
    albums: t("library.tab_albums") || "Альбомы",
    artists: t("library.tab_artists") || "Исполнители",
  };

  return (
    <div className="relative flex h-full w-full overflow-hidden select-none font-sans">
      {/* ── Left Sidebar (AdwNavigationSidebar for Library) ── */}
      <NavigationSidebar>
        <SidebarHeader title={t("library.title") || "Библиотека"} />

        {/* Section 1: Понравившиеся, Кэшированные, На устройстве */}
        <div className="flex flex-col gap-[2px]">
          <SidebarNavItem
            icon={
              <AdwHeartIcon
                filled={activeSection === "likes"}
                className="w-[18px] h-[18px]"
              />
            }
            label={t("library.liked_songs") || "Понравившиеся"}
            active={activeSection === "likes"}
            onClick={() => selectSection("likes")}
            trailing={
              likedCountLoading || likedCount === undefined ? (
                <span className="inline-block h-[10px] w-6 animate-pulse rounded bg-black/10 dark:bg-white/10" />
              ) : (
                <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                  {likedCount}
                </span>
              )
            }
          />

          {showCachedSongs && (
            <SidebarNavItem
              icon={<AdwDownloadIcon className="w-[18px] h-[18px]" />}
              label={t("library.cached.title") || "Кэшированные"}
              active={activeSection === "cached"}
              onClick={() => selectSection("cached")}
              trailing={
                !cachedLoaded ? (
                  <span className="inline-block h-[10px] w-6 animate-pulse rounded bg-black/10 dark:bg-white/10" />
                ) : (
                  <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                    {cachedItems.length}
                  </span>
                )
              }
            />
          )}

          <SidebarNavItem
            icon={<AdwFolderMusicIcon className="w-[18px] h-[18px]" />}
            label={t("library.local.title") || "На устройстве"}
            active={activeSection === "local"}
            onClick={() => selectSection("local")}
            trailing={
              localLoading ? (
                <span className="inline-block h-[10px] w-6 animate-pulse rounded bg-black/10 dark:bg-white/10" />
              ) : (
                <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                  {localTracks.length}
                </span>
              )
            }
          />
        </div>

        <SidebarDivider />

        {/* Section 2: КОЛЛЕКЦИЯ (Все, Плейлисты, Альбомы, Исполнители) */}
        <div className="flex flex-col gap-[2px]">
          <SidebarSectionLabel>
            {t("library.sections.collection") || "Коллекция"}
          </SidebarSectionLabel>

          <SidebarNavItem
            icon={<AdwGridIcon size={17} />}
            label={t("library.tab_all") || "Все"}
            active={activeSection === "all"}
            onClick={() => selectSection("all")}
          />

          <SidebarNavItem
            icon={<AdwPlaylistIcon size={17} />}
            label={t("library.tab_playlists") || "Плейлисты"}
            active={activeSection === "playlists"}
            onClick={() => selectSection("playlists")}
            trailing={
              playlistItems.length +
                externalPlaylistItems.length +
                youtubePlaylistItems.length >
              0 ? (
                <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                  {playlistItems.length +
                    externalPlaylistItems.length +
                    youtubePlaylistItems.length}
                </span>
              ) : undefined
            }
          />

          <SidebarNavItem
            icon={<AdwDiscIcon size={17} />}
            label={t("library.tab_albums") || "Альбомы"}
            active={activeSection === "albums"}
            onClick={() => selectSection("albums")}
            trailing={
              albumItems.length + youtubeAlbumItems.length > 0 ? (
                <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                  {albumItems.length + youtubeAlbumItems.length}
                </span>
              ) : undefined
            }
          />

          <SidebarNavItem
            icon={<AdwArtistIcon size={17} />}
            label={t("library.tab_artists") || "Исполнители"}
            active={activeSection === "artists"}
            onClick={() => selectSection("artists")}
            trailing={
              artistItems.length > 0 ? (
                <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                  {artistItems.length}
                </span>
              ) : undefined
            }
          />
        </div>
      </NavigationSidebar>

      {/* ── Main Content Area ── */}
      <main className="flex-1 min-w-0 h-full flex flex-col overflow-hidden bg-bg-canvas dark:bg-[#1e1e1e]">
        {activeSection === "likes" ? (
          <SavedLikesPage embedded />
        ) : activeSection === "cached" ? (
          <CachedTracksPage embedded />
        ) : activeSection === "local" ? (
          <LocalTracksPage embedded />
        ) : (
          <>
            {/* Controls Header */}
            <div className="px-7 pt-6 pb-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-baseline gap-3">
                <h2 className="text-[22px] font-bold text-text-primary tracking-tight m-0 leading-tight">
                  {tabTitles[activeTab]}
                </h2>
                {filteredItems.length > 0 && (
                  <span className="text-[13px] font-medium text-text-tertiary">
                    {filteredItems.length}
                  </span>
                )}
              </div>

              <LibraryControls
                activeTab={activeTab}
                query={activeState.query}
                onQueryChange={(query) =>
                  setActiveTabState({
                    query,
                    visibleCount: PAGE_SIZE,
                    loadingMore: false,
                  })
                }
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
                onCreatePlaylist={
                  showsPlaylists ? () => openCreatePlaylist() : undefined
                }
              />
            </div>

            {/* Scrollable Content */}
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-y-auto px-7 pb-6 flex flex-col"
            >
              {activeTab === "playlists" && playlistsError ? (
                <div className="mb-[10px] text-caption text-accent-secondary">
                  {t("playlist.error_loading")}
                </div>
              ) : null}
              {initialLoading ? (
                <LibraryGridSkeleton viewMode={viewMode} />
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${activeTab}:${debouncedQuery || "all"}:${viewMode}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12, ease: "easeOut" }}
                    className="flex-1 flex flex-col min-h-full"
                  >
                    <LibraryGrid
                      items={visibleItems}
                      loadingMore={activeState.loadingMore}
                      hasMore={hasMore}
                      hasSearchQuery={hasSearchQuery}
                      activeTab={activeTab}
                      viewMode={viewMode}
                      sentinelRef={sentinelRef}
                      prependNodes={
                        isImporting && importJob
                          ? [
                              <ImportingPlaylistCard
                                key={`importing-playlist-${importJob.id}`}
                                job={importJob}
                                viewMode={viewMode}
                              />,
                            ]
                          : undefined
                      }
                    />
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function OfflineLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get("view") as
    "all" | "likes" | "cached" | "local" | null;
  const [activeSection, setActiveSection] = useState<
    "all" | "likes" | "cached" | "local"
  >(() => {
    if (viewParam && ["likes", "cached", "local", "all"].includes(viewParam)) {
      return viewParam;
    }
    return "all";
  });

  useEffect(() => {
    if (viewParam && ["likes", "cached", "local", "all"].includes(viewParam)) {
      setActiveSection(viewParam);
    } else if (!viewParam) {
      setActiveSection("all");
    }
  }, [viewParam]);

  const selectSection = (section: "all" | "likes" | "cached" | "local") => {
    setActiveSection(section);
    setSearchParams(section === "all" ? {} : { view: section });
  };

  const { t } = useTranslation();
  const source = useOfflineModeStore((state) => state.source);
  const checking = useOfflineModeStore((state) => state.checking);
  const { tracks: savedLikes, isLoading: savedLoading } = useSavedTracks();
  const cachedItems = useCachedTracksStore((state) => state.items);
  const cachedLoaded = useCachedTracksStore((state) => state.loaded);
  const loadCached = useCachedTracksStore((state) => state.load);
  const { tracks: localTracks, isLoading: localLoading } = useLocalTracks();

  useEffect(() => {
    void loadCached();
  }, [loadCached]);

  return (
    <div className="relative flex h-full w-full overflow-hidden select-none font-sans">
      <NavigationSidebar>
        <SidebarHeader title={t("library.title") || "Библиотека"} />

        <div className="mx-1 mb-3 flex items-start gap-2 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.05] border border-black/[0.05] dark:border-white/[0.06] px-2.5 py-2">
          <AdwWifiOffIcon
            size={14}
            className="shrink-0 mt-[2px] text-adw-accent"
          />
          <span className="text-[11.5px] leading-snug text-text-secondary">
            {t(
              source === "manual"
                ? "offline.library_status_manual"
                : "offline.library_status_auto",
            )}
          </span>
        </div>

        <div className="flex flex-col gap-[2px]">
          <SidebarNavItem
            icon={<AdwGridIcon size={17} />}
            label={t("library.tab_all") || "Все"}
            active={activeSection === "all"}
            onClick={() => selectSection("all")}
          />

          <SidebarDivider />

          <SidebarSectionLabel>
            {t("library.offline_media") || "Офлайн-медиатека"}
          </SidebarSectionLabel>

          <SidebarNavItem
            icon={
              <AdwHeartIcon
                filled={activeSection === "likes"}
                className="w-[18px] h-[18px]"
              />
            }
            label={t("library.liked_songs") || "Понравившиеся"}
            active={activeSection === "likes"}
            onClick={() => selectSection("likes")}
            trailing={
              <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                {savedLoading ? "…" : savedLikes.length}
              </span>
            }
          />

          <SidebarNavItem
            icon={<AdwDownloadIcon className="w-[18px] h-[18px]" />}
            label={t("library.cached.title") || "Кэшированные"}
            active={activeSection === "cached"}
            onClick={() => selectSection("cached")}
            trailing={
              <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                {!cachedLoaded ? "…" : cachedItems.length}
              </span>
            }
          />

          <SidebarNavItem
            icon={<AdwFolderMusicIcon className="w-[18px] h-[18px]" />}
            label={t("library.local.title") || "На устройстве"}
            active={activeSection === "local"}
            onClick={() => selectSection("local")}
            trailing={
              <span className="text-[11.5px] text-text-tertiary font-normal tabular-nums">
                {localLoading ? "…" : localTracks.length}
              </span>
            }
          />
        </div>

        <div className="mt-auto pt-4 px-1">
          <button
            type="button"
            disabled={checking}
            onClick={() => void goOnline()}
            className="w-full h-[34px] rounded-[10px] border-0 bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active px-3 text-[12.5px] font-medium text-white shadow-xs transition-colors disabled:cursor-default disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {checking
              ? t("connectivity.retrying")
              : t(
                  source === "manual"
                    ? "offline.go_online"
                    : "offline.reconnect",
                )}
          </button>
        </div>
      </NavigationSidebar>

      <main className="flex-1 min-w-0 h-full overflow-y-auto bg-bg-canvas dark:bg-[#1e1e1e]">
        {activeSection === "likes" ? (
          <SavedLikesPage embedded />
        ) : activeSection === "cached" ? (
          <CachedTracksPage embedded />
        ) : activeSection === "local" ? (
          <LocalTracksPage embedded />
        ) : (
          <div className="px-7 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <OfflineMixCard />
              {savedLikes.length > 0 || savedLoading ? (
                <LikesPlaylistCard
                  count={savedLikes.length}
                  isLoading={savedLoading}
                  onClick={() => selectSection("likes")}
                />
              ) : null}
              <CachedSongsCard onClick={() => selectSection("cached")} />
              <LocalFilesCard onClick={() => selectSection("local")} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function LibraryPage() {
  const offline = useOfflineModeStore((state) => state.offline);
  return offline ? <OfflineLibraryPage /> : <OnlineLibraryPage />;
}
