import { useCallback, useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import {
  AdwAboutIcon,
  AdwBugIcon,
  AdwCopyIcon,
  AdwDownloadIcon,
  AdwFolderOpenIcon,
  AdwPlayIcon,
  AdwRefreshIcon,
  AdwSearchIcon,
  AdwShieldIcon,
  AdwTrashIcon,
  AdwWifiIcon,
  AdwWifiOffIcon,
} from "@/shared/ui";
import { LOCALE_OPTIONS, useTranslation } from "@/languages";
import { cn } from "@/shared/lib";
import {
  Dialog,
  DialogActions,
  DialogButton,
  ToggleSwitch,
  useToast,
} from "@/shared/ui";
import { SegmentedControl } from "@/features/settings/ui/controls";
import { useOnboardingStore } from "@/features/onboarding";
import { useYoutubeSignInStore } from "@/features/youtube-auth";
import { useGitHubSyncStore } from "@/features/github-sync/store/githubSyncStore";
import {
  useConnectivityStore,
  useOfflineModeStore,
} from "@/features/connectivity";
import { usePlayerStore } from "@/features/player";
import { useUpdaterStore } from "@/features/updater";
import { isTypingTarget } from "@/features/navigation/utils/shortcutGuards";
import { useDebugMenuStore } from "../store/debugMenuStore";

type DebugTab = "general" | "storage" | "inspector";

interface CacheStatsSnapshot {
  cacheSize: number;
  httpCacheSize: number;
  indexedDbSize: number;
  localStorageSize: number;
  cachePath: string;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function DebugCard({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <span className="px-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-text-tertiary">
          {label}
        </span>
      ) : null}
      <div className="rounded-[12px] bg-black/[0.03] dark:bg-white/[0.045] border border-black/[0.07] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function DebugRow({
  icon,
  title,
  description,
  control,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[50px] items-center justify-between gap-3 px-3.5 py-2.5">
      {icon ? (
        <span className="flex shrink-0 text-text-secondary">{icon}</span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[13px] font-medium text-text-primary leading-tight">
          {title}
        </span>
        {description ? (
          <span className="text-[11.5px] text-text-secondary leading-snug">
            {description}
          </span>
        ) : null}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

export function DebugMenuModal() {
  const { t, locale, setLocale } = useTranslation();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const isOpen = useDebugMenuStore((s) => s.isOpen);
  const closeDebugMenu = useDebugMenuStore((s) => s.closeDebugMenu);
  const toggleDebugMenu = useDebugMenuStore((s) => s.toggleDebugMenu);

  const onboardingCompleted = useOnboardingStore((s) => s.onboardingCompleted);
  const isWizardOpen = useOnboardingStore((s) => s.isWizardOpen);
  const reopenOnboarding = useOnboardingStore((s) => s.reopenOnboarding);
  const resetOnboardingFlag = useOnboardingStore((s) => s.resetOnboardingFlag);

  const ghUser = useGitHubSyncStore((s) => s.user);
  const ghLastBackupAt = useGitHubSyncStore((s) => s.lastBackupAt);
  const ghHasGistScope = useGitHubSyncStore((s) => s.hasGistScope);

  const offline = useOfflineModeStore((s) => s.offline);
  const enterOffline = useOfflineModeStore((s) => s.enter);
  const leaveOffline = useOfflineModeStore((s) => s.leave);

  const connTripped = useConnectivityStore((s) => s.tripped);
  const connFailures = useConnectivityStore((s) => s.failures);
  const runConnectivityDiag = useConnectivityStore((s) => s.runDiagnostics);

  const playerStatus = usePlayerStore((s) => s.status);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const queueCount = usePlayerStore((s) => s.queue.length);
  const volume = usePlayerStore((s) => s.volume);
  const audioQuality = usePlayerStore((s) => s.audioQuality);

  const updaterStatus = useUpdaterStore((s) => s.status);
  const updaterInfo = useUpdaterStore((s) => s.updateInfo);
  const triggerTestUpdate = useUpdaterStore((s) => s.triggerTestUpdate);
  const resetUpdater = useUpdaterStore((s) => s.reset);

  const [activeTab, setActiveTab] = useState<DebugTab>("general");
  const [confirmClearStorage, setConfirmClearStorage] = useState(false);
  const [toastCycleIdx, setToastCycleIdx] = useState(0);
  const [cacheStats, setCacheStats] = useState<CacheStatsSnapshot | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [storageSearch, setStorageSearch] = useState("");
  const [storageRevision, setStorageRevision] = useState(0);

  const electron =
    typeof window !== "undefined" ? window.refrainElectron : undefined;

  // Secret developer shortcut: Ctrl+Shift+D (or Cmd+Shift+D on macOS)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (isTypingTarget(e.target)) return;
      const hasPrimary = e.ctrlKey || e.metaKey;
      if (hasPrimary && e.shiftKey && !e.altKey && e.code === "KeyD") {
        e.preventDefault();
        e.stopPropagation();
        toggleDebugMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [toggleDebugMenu]);

  const refreshCacheStats = useCallback(async () => {
    if (!electron?.getCacheStats) return;
    setLoadingStats(true);
    try {
      const stats = await electron.getCacheStats();
      setCacheStats(stats);
    } catch {
      setCacheStats(null);
    } finally {
      setLoadingStats(false);
    }
  }, [electron]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClearStorage(false);
      return;
    }
    void refreshCacheStats();
    setStorageRevision((r) => r + 1);
  }, [isOpen, refreshCacheStats]);

  const storageEntries = useMemo(() => {
    void storageRevision;
    if (typeof window === "undefined") return [];
    const items: Array<{ key: string; value: string; bytes: number }> = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      const value = localStorage.getItem(key) ?? "";
      items.push({ key, value, bytes: key.length + value.length });
    }
    items.sort((a, b) => a.key.localeCompare(b.key));
    const q = storageSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (entry) =>
        entry.key.toLowerCase().includes(q) ||
        entry.value.toLowerCase().includes(q),
    );
  }, [storageSearch, storageRevision]);

  const totalLocalStorageBytes = useMemo(() => {
    void storageRevision;
    if (typeof window === "undefined") return 0;
    let total = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      total += key.length + (localStorage.getItem(key)?.length ?? 0);
    }
    return total * 2; // UTF-16 approximation
  }, [storageRevision]);

  const handleLaunchWizard = () => {
    closeDebugMenu();
    reopenOnboarding();
  };

  const handleResetOnboardingFlag = () => {
    resetOnboardingFlag();
    toast.info(t("debug.onboarding_flag_reset_toast"));
  };

  const handleTestToast = () => {
    const kinds = ["info", "success", "error"] as const;
    const kind = kinds[toastCycleIdx % kinds.length];
    setToastCycleIdx((i) => i + 1);
    const msg = t("debug.test_toast_message", { kind });
    if (kind === "success") toast.success(msg);
    else if (kind === "error") toast.error(msg);
    else toast.info(msg);
  };

  const handleOpenYoutubeSignIn = () => {
    closeDebugMenu();
    useYoutubeSignInStore.getState().show("manual");
  };

  const handleToggleOffline = (enabled: boolean) => {
    if (enabled) enterOffline("manual", null);
    else leaveOffline();
  };

  const handleCopyDiagnostics = async () => {
    const payload = {
      capturedAt: new Date().toISOString(),
      theme: theme ?? "system",
      locale,
      onboarding: { onboardingCompleted, isWizardOpen },
      player: {
        status: playerStatus,
        queueCount,
        volume,
        audioQuality,
        currentTrack: currentTrack
          ? { id: currentTrack.id, title: currentTrack.title }
          : null,
      },
      connectivity: {
        offline,
        tripped: connTripped,
        recentFailures: connFailures.length,
      },
      githubGist: {
        connected: Boolean(ghUser),
        login: ghUser?.login ?? null,
        hasGistScope: ghHasGistScope,
        lastBackupAt: ghLastBackupAt,
      },
      storage: {
        keysCount: typeof window !== "undefined" ? localStorage.length : 0,
        estimatedBytes: totalLocalStorageBytes,
      },
      cacheStats,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : null,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      toast.success(t("debug.copied_toast"));
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  const handleExportStorage = () => {
    const dump: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k) dump[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `refrain-storage-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearCovers = async () => {
    await electron?.clearCoversCache?.();
    await refreshCacheStats();
    toast.info(t("debug.cache_cleared_toast"));
  };

  const handleClearAudio = async () => {
    await electron?.clearAudioCache?.(false);
    await refreshCacheStats();
    toast.info(t("debug.cache_cleared_toast"));
  };

  const handleDeleteStorageKey = (key: string) => {
    try {
      localStorage.removeItem(key);
      setStorageRevision((r) => r + 1);
      toast.info(t("debug.key_removed_toast", { key }));
    } catch {}
  };

  const handleClearStorage = () => {
    if (!confirmClearStorage) {
      setConfirmClearStorage(true);
      return;
    }
    try {
      localStorage.clear();
    } catch {}
    window.location.reload();
  };

  const btnClass =
    "inline-flex h-[30px] min-w-[96px] items-center justify-center gap-1.5 rounded-[8px] border-0 bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/10 dark:hover:bg-white/[0.15] px-3 text-[12px] font-medium text-text-primary transition-colors cursor-pointer whitespace-nowrap";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closeDebugMenu();
      }}
      maxWidth={560}
      className="p-0"
    >
      <div className="flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex flex-col gap-3 px-5 pt-5 pb-3.5 border-b border-black/[0.06] dark:border-white/[0.07]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5 min-w-0">
              <h2 className="m-0 text-[16px] font-semibold tracking-tight text-text-primary leading-tight">
                {t("debug.title")}
              </h2>
              <p className="m-0 text-[12px] text-text-secondary leading-snug">
                {t("debug.subtitle")}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] px-2.5 py-1 text-[11px] font-mono text-text-secondary">
              <AdwBugIcon size={13} />
              Ctrl+Shift+D
            </span>
          </div>

          <SegmentedControl
            ariaLabel={t("debug.title")}
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: "general", label: t("debug.tab_general") },
              { value: "storage", label: t("debug.tab_storage") },
              { value: "inspector", label: t("debug.tab_inspector") },
            ]}
          />
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          {activeTab === "general" && (
            <>
              <DebugCard>
                <DebugRow
                  icon={<AdwPlayIcon size={17} />}
                  title={t("debug.launch_wizard_title")}
                  description={t("debug.launch_wizard_desc")}
                  control={
                    <button
                      type="button"
                      onClick={handleLaunchWizard}
                      className="inline-flex h-[30px] min-w-[96px] items-center justify-center gap-1.5 rounded-[8px] border-0 bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active px-3 text-[12px] font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t("debug.launch_wizard_btn")}
                    </button>
                  }
                />
                <DebugRow
                  icon={<AdwRefreshIcon size={17} />}
                  title={t("debug.reset_onboarding_title")}
                  description={
                    onboardingCompleted
                      ? t("debug.onboarding_state_completed")
                      : t("debug.onboarding_state_pending")
                  }
                  control={
                    <button
                      type="button"
                      onClick={handleResetOnboardingFlag}
                      disabled={!onboardingCompleted}
                      className={`${btnClass} disabled:opacity-40 disabled:cursor-default`}
                    >
                      {t("debug.reset_btn")}
                    </button>
                  }
                />
                <DebugRow
                  icon={<AdwDownloadIcon size={17} />}
                  title={t("debug.fake_update_title")}
                  description={t("debug.fake_update_desc")}
                  control={
                    <div className="flex items-center gap-1.5">
                      {updaterStatus !== "idle" && (
                        <button
                          type="button"
                          onClick={resetUpdater}
                          className="inline-flex h-[30px] items-center justify-center rounded-[8px] border-0 bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/10 dark:hover:bg-white/[0.15] px-2.5 text-[12px] font-medium text-text-secondary transition-colors cursor-pointer"
                        >
                          {t("debug.reset_btn")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          closeDebugMenu();
                          triggerTestUpdate();
                        }}
                        className={btnClass}
                      >
                        {t("debug.simulate_btn")}
                      </button>
                    </div>
                  }
                />
              </DebugCard>

              <DebugCard>
                <DebugRow
                  title={t("debug.quick_theme_title")}
                  control={
                    <SegmentedControl
                      value={
                        (theme === "light" || theme === "dark"
                          ? theme
                          : "system") as "system" | "light" | "dark"
                      }
                      onChange={setTheme}
                      options={[
                        { value: "system", label: t("settings.theme.system") },
                        { value: "light", label: t("settings.theme.light") },
                        { value: "dark", label: t("settings.theme.dark") },
                      ]}
                    />
                  }
                />
                <DebugRow
                  title={t("debug.quick_lang_title")}
                  control={
                    <SegmentedControl
                      value={locale}
                      onChange={setLocale}
                      options={LOCALE_OPTIONS.map((opt) => ({
                        value: opt.value,
                        label: opt.value.toUpperCase(),
                      }))}
                    />
                  }
                />
              </DebugCard>

              <DebugCard>
                <DebugRow
                  icon={
                    offline ? (
                      <AdwWifiOffIcon size={17} />
                    ) : (
                      <AdwWifiIcon size={17} />
                    )
                  }
                  title={t("debug.offline_mode_title")}
                  description={t("debug.offline_mode_desc")}
                  control={
                    <ToggleSwitch
                      checked={offline}
                      onChange={handleToggleOffline}
                    />
                  }
                />
                <DebugRow
                  icon={<AdwWifiIcon size={17} />}
                  title={t("debug.connectivity_diag_title")}
                  description={t("debug.connectivity_diag_desc")}
                  control={
                    <button
                      type="button"
                      onClick={() => void runConnectivityDiag()}
                      className={btnClass}
                    >
                      {t("debug.run_btn")}
                    </button>
                  }
                />
                <DebugRow
                  icon={<AdwShieldIcon size={17} />}
                  title={t("debug.youtube_auth_title")}
                  description={t("debug.youtube_auth_desc")}
                  control={
                    <button
                      type="button"
                      onClick={handleOpenYoutubeSignIn}
                      className={btnClass}
                    >
                      {t("debug.trigger_btn")}
                    </button>
                  }
                />
                <DebugRow
                  icon={<AdwAboutIcon size={17} />}
                  title={t("debug.test_toast_title")}
                  description={t("debug.test_toast_desc")}
                  control={
                    <button
                      type="button"
                      onClick={handleTestToast}
                      className={btnClass}
                    >
                      {t("debug.toast_sample_btn")}
                    </button>
                  }
                />
              </DebugCard>
            </>
          )}

          {activeTab === "storage" && (
            <>
              <DebugCard label={t("debug.copy_diag_title")}>
                <DebugRow
                  icon={<AdwCopyIcon size={17} />}
                  title={t("debug.copy_diag_title")}
                  description={t("debug.copy_diag_desc")}
                  control={
                    <button
                      type="button"
                      onClick={() => void handleCopyDiagnostics()}
                      className={btnClass}
                    >
                      {t("debug.copy_btn")}
                    </button>
                  }
                />
                <DebugRow
                  icon={<AdwDownloadIcon size={17} />}
                  title="LocalStorage"
                  description={`${typeof window !== "undefined" ? localStorage.length : 0} keys · ${formatBytes(totalLocalStorageBytes)}`}
                  control={
                    <button
                      type="button"
                      onClick={handleExportStorage}
                      className={btnClass}
                    >
                      {t("debug.export_storage_btn")}
                    </button>
                  }
                />
              </DebugCard>

              {electron?.getCacheStats ? (
                <DebugCard label={t("debug.cache_stats_title")}>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[11.5px] font-mono text-text-secondary flex-1">
                      <span>
                        HTTP:{" "}
                        <strong className="text-text-primary">
                          {cacheStats
                            ? formatBytes(cacheStats.httpCacheSize)
                            : "—"}
                        </strong>
                      </span>
                      <span>
                        IndexedDB:{" "}
                        <strong className="text-text-primary">
                          {cacheStats
                            ? formatBytes(cacheStats.indexedDbSize)
                            : "—"}
                        </strong>
                      </span>
                      <span>
                        Total Cache:{" "}
                        <strong className="text-text-primary">
                          {cacheStats ? formatBytes(cacheStats.cacheSize) : "—"}
                        </strong>
                      </span>
                      <span>
                        Storage:{" "}
                        <strong className="text-text-primary">
                          {cacheStats
                            ? formatBytes(cacheStats.localStorageSize)
                            : "—"}
                        </strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void refreshCacheStats()}
                      className={btnClass}
                    >
                      <AdwRefreshIcon
                        size={13}
                        className={loadingStats ? "animate-spin" : undefined}
                      />
                      <span>{t("debug.cache_refresh_btn")}</span>
                    </button>
                  </div>

                  <div className="px-3.5 py-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void electron.openCacheFolder()}
                      className={btnClass}
                    >
                      <AdwFolderOpenIcon size={13} />
                      <span>{t("debug.open_cache_dir_btn")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleClearCovers()}
                      className={btnClass}
                    >
                      <span>{t("debug.clear_covers_btn")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleClearAudio()}
                      className={btnClass}
                    >
                      <span>{t("debug.clear_audio_btn")}</span>
                    </button>
                  </div>
                </DebugCard>
              ) : null}

              <DebugCard>
                <DebugRow
                  icon={<AdwTrashIcon size={17} />}
                  title={t("debug.clear_storage_title")}
                  description={t("debug.clear_storage_desc")}
                  control={
                    <button
                      type="button"
                      onClick={handleClearStorage}
                      className={cn(
                        "inline-flex h-[30px] min-w-[96px] items-center justify-center rounded-[8px] border-0 px-3 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap",
                        confirmClearStorage
                          ? "bg-[#e01b24] hover:bg-[#c01c28] text-white"
                          : "bg-[#e01b24]/12 hover:bg-[#e01b24]/22 text-[#e01b24]",
                      )}
                    >
                      {confirmClearStorage
                        ? t("debug.confirm_reset_btn")
                        : t("debug.clear_btn")}
                    </button>
                  }
                />
              </DebugCard>
            </>
          )}

          {activeTab === "inspector" && (
            <>
              <DebugCard label={t("debug.inspector_runtime_label")}>
                <div className="px-3.5 py-3 text-[11.5px] font-mono text-text-secondary grid grid-cols-2 gap-x-4 gap-y-1.5">
                  <span>
                    status:{" "}
                    <strong className="text-text-primary">
                      {playerStatus}
                    </strong>
                  </span>
                  <span>
                    queue:{" "}
                    <strong className="text-text-primary">{queueCount}</strong>
                  </span>
                  <span>
                    quality:{" "}
                    <strong className="text-text-primary">
                      {audioQuality}
                    </strong>
                  </span>
                  <span>
                    volume:{" "}
                    <strong className="text-text-primary">
                      {Math.round(volume * 100)}%
                    </strong>
                  </span>
                  <span>
                    offline:{" "}
                    <strong className="text-text-primary">
                      {String(offline)}
                    </strong>
                  </span>
                  <span>
                    netFailures:{" "}
                    <strong className="text-text-primary">
                      {connFailures.length}
                      {connTripped ? " (tripped)" : ""}
                    </strong>
                  </span>
                  <span className="col-span-2 truncate">
                    updater:{" "}
                    <strong className="text-text-primary">
                      {updaterStatus}
                      {updaterInfo?.version ? ` (v${updaterInfo.version})` : ""}
                    </strong>
                  </span>
                  <span className="col-span-2 truncate">
                    track:{" "}
                    <strong className="text-text-primary">
                      {currentTrack
                        ? `${currentTrack.title} (${currentTrack.id})`
                        : "none"}
                    </strong>
                  </span>
                  <span className="col-span-2 truncate">
                    githubGist:{" "}
                    <strong className="text-text-primary">
                      {ghUser
                        ? `@${ghUser.login}${ghHasGistScope === false ? " [no gist scope]" : ""}${ghLastBackupAt ? ` · ${new Date(ghLastBackupAt).toLocaleTimeString()}` : ""}`
                        : "disconnected"}
                    </strong>
                  </span>
                </div>
              </DebugCard>

              <DebugCard label={t("debug.inspector_storage_label")}>
                <div className="px-3 py-2 flex items-center gap-2">
                  <AdwSearchIcon
                    size={14}
                    className="text-text-tertiary shrink-0"
                  />
                  <input
                    type="text"
                    value={storageSearch}
                    onChange={(e) => setStorageSearch(e.target.value)}
                    placeholder={t("debug.inspector_search_placeholder")}
                    className="w-full border-0 bg-transparent text-[12px] font-mono text-text-primary placeholder:text-text-tertiary outline-none"
                  />
                  <span className="text-[11px] font-mono text-text-tertiary shrink-0">
                    {storageEntries.length}
                  </span>
                </div>
                <div className="max-h-[210px] overflow-y-auto divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {storageEntries.length === 0 ? (
                    <div className="px-3.5 py-4 text-center text-[12px] text-text-tertiary">
                      {t("debug.inspector_empty")}
                    </div>
                  ) : (
                    storageEntries.map((entry) => (
                      <div
                        key={entry.key}
                        className="flex items-center justify-between gap-3 px-3.5 py-2 hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
                      >
                        <div className="min-w-0 flex-1 flex flex-col">
                          <span className="text-[11.5px] font-mono font-medium text-text-primary truncate">
                            {entry.key}
                          </span>
                          <span className="text-[11px] font-mono text-text-tertiary truncate">
                            {entry.value.slice(0, 120)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteStorageKey(entry.key)}
                          title={t("common.delete")}
                          className="flex size-[24px] shrink-0 items-center justify-center rounded-[6px] border-0 bg-transparent text-text-tertiary hover:text-[#e01b24] hover:bg-[#e01b24]/10 transition-colors cursor-pointer"
                        >
                          <AdwTrashIcon size={13} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </DebugCard>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-black/[0.06] dark:border-white/[0.07]">
          <DialogActions>
            <DialogButton variant="primary" onClick={closeDebugMenu}>
              {t("debug.close_btn")}
            </DialogButton>
          </DialogActions>
        </div>
      </div>
    </Dialog>
  );
}
