import { useState, useMemo, useSyncExternalStore, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AdwPlaybackSettingsIcon,
  AdwKeyboardIcon,
  AdwAppearanceIcon,
  AdwStorageIcon,
  AdwAboutIcon,
  AdwClearIcon,
  DiscordBrandIcon,
  YoutubeBrandIcon,
  GithubBrandIcon,
  NavigationSidebar,
  SidebarDivider,
  SidebarHeader,
  SidebarNavItem,
  SidebarSectionLabel,
} from "@/shared/ui";
import { SearchIcon } from "@/features/navigation/ui/WindowControlIcons";
import { useTranslation, getTranslationsForAllLocales } from "@/languages";
import { playerEngine } from "@/features/player";
import { GitHubTab } from "@/features/github-sync/ui/GitHubTab";
import {
  PlaybackTab,
  ShortcutsTab,
  AppearanceTab,
  StorageTab,
  AboutTab,
  DiscordTab,
  YoutubeTab,
} from "./tabs";

type TabId =
  | "Playback"
  | "Shortcuts"
  | "Discord"
  | "Youtube"
  | "GitHub"
  | "Appearance"
  | "Storage"
  | "About";

const TAB_ICONS: Record<
  TabId,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  Playback: AdwPlaybackSettingsIcon,
  Shortcuts: AdwKeyboardIcon,
  Discord: DiscordBrandIcon,
  Youtube: YoutubeBrandIcon,
  GitHub: GithubBrandIcon,
  Appearance: AdwAppearanceIcon,
  Storage: AdwStorageIcon,
  About: AdwAboutIcon,
};

type TabGroupKey = "player" | "integrations" | "application";

const TAB_GROUPS: { labelKey: TabGroupKey; ids: TabId[] }[] = [
  { labelKey: "player", ids: ["Playback", "Shortcuts"] },
  { labelKey: "integrations", ids: ["Youtube", "Discord", "GitHub"] },
  { labelKey: "application", ids: ["Appearance", "Storage", "About"] },
];

const SETTING_ITEMS: { tabId: TabId; keys: readonly string[] }[] = [
  {
    tabId: "Playback",
    keys: [
      "settings.tabs.playback",
      "settings.playback.description",
      "settings.autoplay_similar.title",
      "settings.autoplay_similar.description",
      "settings.track_double_click.title",
      "settings.track_double_click.description",
      "settings.default_playback_context.title",
      "settings.default_playback_context.description",
      "settings.audio.pause_on_device_change.title",
      "settings.audio.pause_on_device_change.description",
    ],
  },
  {
    tabId: "Shortcuts",
    keys: [
      "settings.tabs.shortcuts",
      "settings.shortcuts.description",
      "settings.shortcuts.global_section",
      "settings.shortcuts.global_desc",
      "settings.shortcuts.main_app_section",
      "settings.shortcuts.main_app_desc",
      "settings.shortcuts.play_pause",
      "settings.shortcuts.next_track",
      "settings.shortcuts.prev_track",
      "settings.shortcuts.seek_forward",
      "settings.shortcuts.seek_backward",
      "settings.shortcuts.volume_up",
      "settings.shortcuts.volume_down",
      "settings.shortcuts.toggle_mute",
      "settings.shortcuts.search",
      "settings.shortcuts.toggle_queue",
      "settings.shortcuts.toggle_fullscreen",
      "settings.shortcuts.quick_like_song",
      "settings.shortcuts.show_main_window",
      "settings.shortcuts.volume_hold.title",
      "settings.shortcuts.volume_step.title",
    ],
  },
  {
    tabId: "Discord",
    keys: [
      "settings.tabs.discord",
      "settings.discord.description",
      "settings.discord.enable.title",
      "settings.discord.enable.description",
      "settings.discord.status_display.title",
      "settings.discord.show_artwork.title",
      "settings.discord.show_artist_image.title",
      "settings.discord.show_timeline.title",
      "settings.discord.show_paused.title",
      "settings.discord.show_download_button.title",
    ],
  },
  {
    tabId: "GitHub",
    keys: [
      "settings.tabs.github",
      "settings.github.description",
      "settings.github.pat_section",
      "settings.github.pat_desc",
      "settings.github.backups_section",
      "settings.github.autosync_title",
      "settings.github.autosync_desc",
      "settings.github.backup_title",
      "settings.github.restore_title",
      "settings.github.local_file_section",
      "settings.github.local_file_title",
      "settings.github.local_file_desc",
    ],
  },
  {
    tabId: "Youtube",
    keys: [
      "settings.tabs.youtube",
      "settings.youtube.description",
      "settings.youtube.auth_title",
      "settings.youtube.auth_description",
      "settings.youtube.account_playback.title",
      "settings.youtube.prompt_sign_in.title",
      "settings.youtube.sync_library.title",
    ],
  },
  {
    tabId: "Appearance",
    keys: [
      "settings.tabs.appearance",
      "settings.language.label",
      "settings.language.description",
      "settings.theme.title",
      "settings.theme.description",
      "settings.theme.light",
      "settings.theme.dark",
      "settings.theme.system",
      "settings.appearance.accent_title",
      "settings.appearance.accent_desc",
      "settings.appearance.cover_background_title",
      "settings.appearance.cover_background_desc",
      "settings.appearance.mini_player_cover_progress_title",
      "settings.appearance.mini_player_cover_progress_desc",
      "settings.remember_window_bounds.title",
      "settings.remember_window_bounds.description",
    ],
  },
  {
    tabId: "Storage",
    keys: [
      "settings.tabs.storage",
      "settings.storage.description",
      "settings.storage.cache_row_title",
      "settings.storage.cache_limit",
      "settings.storage.cached_in_library",
      "settings.storage.categories.liked",
      "settings.storage.categories.shared",
      "settings.storage.categories.local",
      "settings.storage.downloads_limit",
      "settings.storage.sign_out_choice",
    ],
  },
  {
    tabId: "About",
    keys: [
      "settings.tabs.about",
      "settings.about.tab_description",
      "settings.about.tagline",
      "settings.about.updates_title",
      "settings.about.check_updates",
      "settings.about.privacy_policy",
      "settings.about.license_title",
      "settings.about.report_issue",
      "settings.about.website",
      "settings.about.github",
      "settings.about.telegram",
    ],
  },
];

export default function SettingsPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    tabParam && tabParam in TAB_ICONS ? tabParam : "Playback",
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (tabParam && tabParam in TAB_ICONS) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const shouldShowMiniPlayer = useSyncExternalStore(
    playerEngine.subscribe,
    () => {
      const state = playerEngine.getSnapshot();
      return state.currentTrack !== null && state.status !== "idle";
    },
    () => false,
  );

  const tabLabels = useMemo<Record<TabId, string>>(
    () => ({
      Playback: t("settings.tabs.playback") || "Воспроизведение",
      Shortcuts: t("settings.tabs.shortcuts") || "Горячие клавиши",
      Discord: t("settings.tabs.discord") || "Discord RPC",
      Youtube: t("settings.tabs.youtube") || "YouTube",
      GitHub: t("settings.tabs.github") || "GitHub Sync",
      Appearance: t("settings.tabs.appearance") || "Оформление",
      Storage: t("settings.tabs.storage") || "Память и кэш",
      About: t("settings.tabs.about") || "О программе",
    }),
    [t],
  );

  const tabDescriptions = useMemo<Record<TabId, string>>(
    () => ({
      Playback:
        t("settings.playback.description") ||
        "Настройки звука и поведения проигрывателя",
      Shortcuts:
        t("settings.shortcuts.description") ||
        "Системные комбинации клавиш и управление",
      Discord:
        t("settings.discord.description") ||
        "Отображение текущего трека в статусе Discord",
      Youtube:
        t("settings.youtube.description") || "Интеграция с аккаунтом YouTube",
      GitHub:
        t("settings.github.description") ||
        "Облачное сохранение треков и резервное копирование через GitHub токен",
      Appearance:
        t("settings.theme.description") || "Тема оформления и визуальный стиль",
      Storage:
        t("settings.storage.description") ||
        "Управление локальными файлами и кэшем",
      About:
        t("settings.about.tab_description") ||
        "Версия, обновления, ссылки и сведения о приложении",
    }),
    [t],
  );

  const groupLabels: Record<TabGroupKey, string> = {
    player: t("settings.groups.player") || "Плеер",
    integrations: t("settings.groups.integrations") || "Сервисы",
    application: t("settings.groups.application") || "Приложение",
  };

  const matchingTabIds = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const query = searchQuery.toLowerCase().trim();
    const set = new Set<TabId>();

    for (const [id, label] of Object.entries(tabLabels)) {
      if (label.toLowerCase().includes(query)) set.add(id as TabId);
    }
    for (const [id, desc] of Object.entries(tabDescriptions)) {
      if (desc.toLowerCase().includes(query)) set.add(id as TabId);
    }
    for (const entry of SETTING_ITEMS) {
      const matched = entry.keys.some((key) =>
        getTranslationsForAllLocales(key).some((txt) =>
          txt.toLowerCase().includes(query),
        ),
      );
      if (matched) {
        set.add(entry.tabId);
      }
    }
    return set;
  }, [searchQuery, tabLabels, tabDescriptions]);

  const filteredGroups = useMemo(() => {
    if (!matchingTabIds) return TAB_GROUPS;
    return TAB_GROUPS.map((group) => ({
      ...group,
      ids: group.ids.filter((id) => matchingTabIds.has(id)),
    })).filter((group) => group.ids.length > 0);
  }, [matchingTabIds]);

  useEffect(() => {
    if (!matchingTabIds || matchingTabIds.size === 0) return;
    if (!matchingTabIds.has(activeTab)) {
      const firstMatch = filteredGroups[0]?.ids[0];
      if (firstMatch) setActiveTab(firstMatch);
    }
  }, [matchingTabIds, activeTab, filteredGroups]);

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-bg-canvas dark:bg-[#1e1e1e] text-text-primary select-none font-sans">
      {/* ── Left Sidebar (AdwNavigationSidebar) ── */}
      <NavigationSidebar>
        <SidebarHeader title={t("settings.title") || "Настройки"} />

        {/* Search Header */}
        <div
          role="search"
          data-no-window-drag
          className="mb-3 flex h-[32px] w-full items-center gap-[8px] rounded-[9px] bg-white/75 dark:bg-white/[0.04] border border-border-primary/40 dark:border-white/[0.07] px-[10px] text-text-primary transition-colors focus-within:border-black/25 dark:focus-within:border-white/25"
        >
          <SearchIcon size={16} className="shrink-0 text-text-secondary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("settings.search_placeholder") || "Поиск настроек…"}
            aria-label={t("settings.search_placeholder") || "Поиск настроек…"}
            spellCheck={false}
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === "Escape" && searchQuery) {
                e.preventDefault();
                setSearchQuery("");
              }
            }}
            className="h-[32px] min-w-0 flex-1 border-none bg-transparent p-0 text-label leading-[32px] font-[400] text-text-primary outline-none placeholder:text-text-secondary"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label={t("track_search.clear")}
              data-no-tooltip="true"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setSearchQuery("")}
              className="-mr-[2px] flex shrink-0 items-center justify-center border-none bg-transparent p-0 cursor-pointer text-text-tertiary transition-colors hover:text-text-primary"
            >
              <AdwClearIcon size={15} />
            </button>
          )}
        </div>

        {/* Grouped Sidebar Rows */}
        <nav className="flex flex-1 flex-col">
          {filteredGroups.length === 0 ? (
            <p className="px-3 py-4 text-[13px] text-text-tertiary">
              {t("search.no_results") || "Ничего не найдено"}
            </p>
          ) : (
            filteredGroups.map((group, groupIndex) => (
              <div key={group.labelKey} className="flex flex-col">
                {groupIndex > 0 && <SidebarDivider />}
                <div className="flex flex-col gap-[2px]">
                  <SidebarSectionLabel>
                    {groupLabels[group.labelKey]}
                  </SidebarSectionLabel>
                  {group.ids.map((id) => {
                    const Icon = TAB_ICONS[id];
                    return (
                      <SidebarNavItem
                        key={id}
                        icon={<Icon size={17} />}
                        label={tabLabels[id]}
                        active={activeTab === id}
                        onClick={() => setActiveTab(id)}
                      />
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </nav>
      </NavigationSidebar>

      {/* ── Content Area (AdwPreferencesPage) ── */}
      <main
        className={`flex-1 min-w-0 h-full overflow-y-auto px-7 pt-6 bg-bg-canvas dark:bg-[#1e1e1e] ${shouldShowMiniPlayer ? "pb-28" : "pb-8"}`}
      >
        <div className="w-full">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-[22px] font-bold text-text-primary tracking-tight leading-tight m-0">
              {tabLabels[activeTab]}
            </h1>
            {tabDescriptions[activeTab] && (
              <p className="text-[13px] text-text-secondary mt-1">
                {tabDescriptions[activeTab]}
              </p>
            )}
          </div>

          {/* Tab content inside Libadwaita Preferences Group cards */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === "Playback" && (
              <PlaybackTab searchQuery={searchQuery} />
            )}
            {activeTab === "Shortcuts" && (
              <ShortcutsTab searchQuery={searchQuery} />
            )}
            {activeTab === "Discord" && (
              <DiscordTab searchQuery={searchQuery} />
            )}
            {activeTab === "Youtube" && (
              <YoutubeTab searchQuery={searchQuery} />
            )}
            {activeTab === "GitHub" && <GitHubTab searchQuery={searchQuery} />}
            {activeTab === "Appearance" && (
              <AppearanceTab searchQuery={searchQuery} />
            )}
            {activeTab === "Storage" && (
              <StorageTab searchQuery={searchQuery} />
            )}
            {activeTab === "About" && <AboutTab searchQuery={searchQuery} />}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
