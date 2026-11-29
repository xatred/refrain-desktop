import {
  AdwAddIcon,
  AdwClearIcon,
  AdwGridIcon,
  AdwListIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { SearchIcon } from "@/features/navigation/ui/WindowControlIcons";
import { HERO_GLASS_CLASS } from "@/shared/ui";
import type { LibraryTab, LibraryViewMode } from "../types";
import { useTranslation } from "@/languages";

interface LibraryControlsProps {
  activeTab: LibraryTab;
  query: string;
  onQueryChange: (query: string) => void;
  viewMode: LibraryViewMode;
  onViewModeChange: (mode: LibraryViewMode) => void;
  onCreatePlaylist?: () => void;
}

export default function LibraryControls({
  activeTab,
  query,
  onQueryChange,
  viewMode,
  onViewModeChange,
  onCreatePlaylist,
}: LibraryControlsProps) {
  const { t } = useTranslation();

  const placeholderByTab: Record<LibraryTab, string> = {
    all: t("library.search_all"),
    playlists: t("library.search_playlists"),
    albums: t("library.search_albums"),
    artists: t("library.search_artists"),
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {/* Unified HERO_GLASS Search Entry */}
      <div
        role="search"
        data-no-window-drag
        className={`flex h-[32px] w-[220px] items-center gap-[8px] rounded-[9px] px-[10px] text-text-primary transition-colors ${HERO_GLASS_CLASS}`}
      >
        <SearchIcon size={16} className="shrink-0 text-text-secondary" />
        <input
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholderByTab[activeTab]}
          aria-label={placeholderByTab[activeTab]}
          spellCheck={false}
          autoComplete="off"
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.preventDefault();
              onQueryChange("");
            }
          }}
          className="h-[32px] min-w-0 flex-1 border-none bg-transparent p-0 text-label leading-[32px] font-[400] text-text-primary outline-none placeholder:text-text-secondary"
        />
        {query.length > 0 && (
          <button
            type="button"
            aria-label={t("track_search.clear")}
            data-no-tooltip="true"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onQueryChange("")}
            className="-mr-[2px] flex shrink-0 items-center justify-center border-none bg-transparent p-0 cursor-pointer text-text-tertiary transition-colors hover:text-text-primary"
          >
            <AdwClearIcon size={15} />
          </button>
        )}
      </div>

      {/* Libadwaita Segmented View Switcher (Grid / List) */}
      <div
        className={`inline-flex h-[32px] items-center p-[2px] rounded-[9px] ${HERO_GLASS_CLASS}`}
      >
        <button
          type="button"
          onClick={() => onViewModeChange("grid")}
          className={`h-[26px] w-[30px] flex items-center justify-center rounded-[7px] border-0 cursor-pointer transition-all ${
            viewMode === "grid"
              ? "bg-white dark:bg-[#3a3a3a] text-text-primary shadow-xs"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/[0.05] dark:hover:bg-white/[0.05]"
          }`}
          aria-label={t("library.view_grid")}
        >
          <AdwGridIcon size={15} />
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange("list")}
          className={`h-[26px] w-[30px] flex items-center justify-center rounded-[7px] border-0 cursor-pointer transition-all ${
            viewMode === "list"
              ? "bg-white dark:bg-[#3a3a3a] text-text-primary shadow-xs"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/[0.05] dark:hover:bg-white/[0.05]"
          }`}
          aria-label={t("library.view_list")}
        >
          <AdwListIcon size={15} />
        </button>
      </div>

      {/* Libadwaita Create Playlist Button */}
      {onCreatePlaylist && (
        <button
          type="button"
          onClick={onCreatePlaylist}
          className="h-[32px] px-3.5 rounded-[9px] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white font-medium text-[13px] flex items-center gap-1.5 shadow-xs transition-all active:scale-95 border-0 cursor-pointer"
          title={t("library.create_playlist")}
        >
          <AdwAddIcon size={16} />
          <span>{t("library.create_playlist")}</span>
        </button>
      )}
    </div>
  );
}
