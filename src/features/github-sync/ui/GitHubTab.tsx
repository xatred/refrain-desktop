import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  AccountCard,
  AdwCheckIcon,
  AdwDownloadIcon,
  AdwExternalLinkIcon,
  AdwEyeIcon,
  AdwEyeOffIcon,
  AdwRefreshIcon,
  AdwUploadIcon,
  AdwWarningIcon,
  Dialog,
  DialogActions,
  DialogButton,
  DialogHeader,
  GithubBrandIcon,
  ToggleSwitch,
  useToast,
} from "@/shared/ui";
import { useTranslation } from "@/languages";
import { readLocalLikes } from "@/features/library/hooks/useLikedTracks";
import { localLibrary } from "@/shared/api/localLibrary";
import {
  SegmentedControl,
  SettingRow,
  SettingSection,
} from "@/features/settings/ui/controls";
import { useGitHubSyncStore, type RestoreMode } from "../store/githubSyncStore";

function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString();
}

export function GitHubTab({ searchQuery }: { searchQuery?: string }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const {
    token,
    user,
    autoSync,
    isValidating,
    isCheckingCloud,
    isSyncing,
    status,
    statusMessage,
    lastBackupAt,
    gistUrl,
    cloudSummary,
    setToken,
    setAutoSync,
    verifyToken,
    refreshCloudSummary,
    disconnect,
    backupToGitHub,
    restoreFromGitHub,
    exportBackupPayload,
    importBackupJson,
  } = useGitHubSyncStore();

  const [inputToken, setInputToken] = useState(token);
  const [showToken, setShowToken] = useState(false);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>("merge");
  const [confirmAction, setConfirmAction] = useState<
    "backup" | "restore" | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputToken(token);
  }, [token]);

  useEffect(() => {
    if (token && !user) {
      void verifyToken(token);
    }
  }, [token, user, verifyToken]);

  const localTracksCount = readLocalLikes().length;
  const localPlaylistsCount = localLibrary.listPlaylists().length;
  const localTotal =
    localTracksCount +
    localPlaylistsCount +
    (localLibrary.listSavedCollections("albums")?.items?.length || 0) +
    (localLibrary.listSavedCollections("artists")?.items?.length || 0);

  const cloudTotal = cloudSummary
    ? cloudSummary.tracksCount +
      cloudSummary.playlistsCount +
      cloudSummary.albumsCount +
      cloudSummary.artistsCount
    : 0;

  const needsOverwriteConfirm = localTotal === 0 && cloudTotal > 0;
  const activeGistUrl = cloudSummary?.gistUrl || gistUrl;

  const handleSaveToken = async () => {
    const trimmed = inputToken.trim();
    if (!trimmed) {
      toast(
        t("settings.github.toast_enter_token") ||
          "Введите токен GitHub (ghp_...)",
        "error",
      );
      return;
    }
    setToken(trimmed);
    const ok = await verifyToken(trimmed);
    if (ok) {
      toast(
        t("settings.github.toast_connected") ||
          "GitHub токен успешно подключён!",
        "checkmark",
      );
    } else {
      toast(
        t("settings.github.toast_connect_failed") ||
          "Не удалось подключиться к GitHub",
        "error",
      );
    }
  };

  const handleBackup = async (force = false) => {
    toast(
      t("settings.github.toast_backup_started") ||
        "Создание резервной копии в GitHub…",
      "info",
    );
    const ok = await backupToGitHub({ force });
    setConfirmAction(null);
    if (ok) {
      toast(
        t("settings.github.toast_backup_success") ||
          "Резервная копия успешно сохранена в GitHub Gist!",
        "checkmark",
      );
    } else {
      toast(
        useGitHubSyncStore.getState().statusMessage ||
          t("settings.github.toast_backup_failed") ||
          "Ошибка создания резервной копии",
        "error",
      );
    }
  };

  const handleRestore = async () => {
    toast(
      t("settings.github.toast_restore_started") ||
        "Восстановление библиотеки из GitHub…",
      "info",
    );
    const ok = await restoreFromGitHub(undefined, { mode: restoreMode });
    setConfirmAction(null);
    if (ok) {
      toast(
        t("settings.github.toast_restore_success") ||
          "Библиотека успешно восстановлена из GitHub!",
        "checkmark",
      );
    } else {
      toast(
        useGitHubSyncStore.getState().statusMessage ||
          t("settings.github.toast_restore_failed") ||
          "Ошибка восстановления из GitHub",
        "error",
      );
    }
  };

  const handleExportFile = () => {
    try {
      const payload = exportBackupPayload();
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const a = document.createElement("a");
      a.href = url;
      a.download = `refrain-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast(
        t("settings.github.toast_export_success") ||
          "Резервная копия сохранена в файл JSON",
        "checkmark",
      );
    } catch {
      toast(
        t("settings.github.toast_export_failed") ||
          "Не удалось экспортировать файл",
        "error",
      );
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const raw = await file.text();
      const ok = await importBackupJson(raw, { mode: restoreMode });
      if (ok) {
        toast(
          t("settings.github.toast_import_success") ||
            "Библиотека импортирована из файла!",
          "checkmark",
        );
      } else {
        toast(
          useGitHubSyncStore.getState().statusMessage ||
            t("settings.github.toast_import_failed") ||
            "Ошибка импорта файла",
          "error",
        );
      }
    } catch {
      toast(
        t("settings.github.toast_import_failed") || "Ошибка чтения файла",
        "error",
      );
    }
  };

  const accountSubtitle = user
    ? cloudSummary
      ? t("settings.github.connected_cloud_subtitle", {
          login: user.login,
          tracks: cloudSummary.tracksCount,
          playlists: cloudSummary.playlistsCount,
        })
      : t("settings.github.connected_no_backup", { login: user.login })
    : t("settings.github.disconnected_subtitle");

  const backupSubtitle = cloudSummary?.updatedAt
    ? t("settings.github.backup_desc_last", {
        time: formatShortDate(cloudSummary.updatedAt),
      })
    : lastBackupAt
      ? t("settings.github.backup_desc_last", { time: lastBackupAt })
      : t("settings.github.backup_desc_default");

  const isDangerousConfirm =
    (confirmAction === "backup" && needsOverwriteConfirm) ||
    (confirmAction === "restore" && restoreMode === "replace");

  const confirmTitle =
    confirmAction === "backup"
      ? t("settings.github.confirm_backup_title")
      : t("settings.github.confirm_restore_title");

  const confirmDescription =
    confirmAction === "backup"
      ? needsOverwriteConfirm && cloudSummary
        ? t("settings.github.confirm_backup_overwrite_desc", {
            tracks: cloudSummary.tracksCount,
            playlists: cloudSummary.playlistsCount,
          })
        : t("settings.github.confirm_backup_desc", {
            tracks: localTracksCount,
            playlists: localPlaylistsCount,
          })
      : cloudSummary
        ? t(
            restoreMode === "replace"
              ? "settings.github.confirm_restore_replace_desc"
              : "settings.github.confirm_restore_merge_desc",
            {
              tracks: cloudSummary.tracksCount,
              playlists: cloudSummary.playlistsCount,
            },
          )
        : t(
            restoreMode === "replace"
              ? "settings.github.confirm_restore_replace_simple"
              : "settings.github.confirm_restore_merge_simple",
          );

  const confirmButtonLabel =
    confirmAction === "backup"
      ? needsOverwriteConfirm
        ? t("settings.github.overwrite_confirm")
        : t("settings.github.backup_btn")
      : t("settings.github.restore_btn");

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Compact Account Card */}
      <AccountCard
        avatarUrl={user?.avatar_url}
        placeholderIcon={
          <GithubBrandIcon size={28} className="text-text-primary" />
        }
        statusBadge={
          user ? (
            <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full bg-adw-accent ring-2 ring-bg-surface dark:ring-[#242424] z-10" />
          ) : null
        }
        title={
          user
            ? user.name || `@${user.login}`
            : t("settings.github.title") || "GitHub Sync"
        }
        subtitle={accountSubtitle}
        loading={isValidating && !user}
        action={
          user ? (
            <div className="flex items-center gap-2">
              {activeGistUrl && (
                <a
                  href={activeGistUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t("settings.github.open_gist") || "Открыть Gist"}
                  aria-label={t("settings.github.open_gist") || "Открыть Gist"}
                  className="flex h-[32px] w-[32px] items-center justify-center rounded-[9px] text-text-secondary hover:text-text-primary bg-black/5 dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/[0.1] transition-colors"
                >
                  <AdwExternalLinkIcon size={15} />
                </a>
              )}
              <button
                type="button"
                onClick={() => void refreshCloudSummary()}
                disabled={isCheckingCloud || isSyncing}
                title={
                  t("settings.github.refresh_cloud") ||
                  "Проверить облачную копию"
                }
                aria-label={
                  t("settings.github.refresh_cloud") ||
                  "Проверить облачную копию"
                }
                className="flex h-[32px] w-[32px] items-center justify-center rounded-[9px] text-text-secondary hover:text-text-primary bg-black/5 dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/[0.1] transition-colors border-0 cursor-pointer disabled:opacity-50"
              >
                <AdwRefreshIcon
                  size={15}
                  className={isCheckingCloud ? "animate-spin" : ""}
                />
              </button>
              <button
                type="button"
                onClick={disconnect}
                className="h-[32px] px-3.5 rounded-[9px] text-[12px] font-medium text-text-secondary hover:text-text-primary bg-black/5 dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/[0.1] transition-colors border-0 cursor-pointer"
              >
                {t("settings.github.disconnect") || "Отключить"}
              </button>
            </div>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/5 dark:bg-white/[0.06] text-text-tertiary">
              {t("settings.github.disconnected") || "Не подключено"}
            </span>
          )
        }
      />

      {/* Token Input Section (shown only when disconnected) */}
      {!user && (
        <SettingSection label={t("settings.github.pat_section")}>
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <input
                  type={showToken ? "text" : "password"}
                  value={inputToken}
                  onChange={(e) => setInputToken(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleSaveToken();
                    }
                  }}
                  placeholder={t("settings.github.pat_placeholder")}
                  className="w-full h-[34px] rounded-[9px] bg-black/[0.04] dark:bg-[#1a1a1a] border border-black/[0.08] dark:border-white/[0.09] pl-3 pr-9 text-[13px] text-text-primary placeholder:text-text-tertiary font-mono focus:outline-none focus:border-adw-accent focus:ring-1 focus:ring-adw-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  aria-label={
                    showToken
                      ? t("settings.github.hide_token")
                      : t("settings.github.show_token")
                  }
                  className="absolute right-1.5 flex h-[24px] w-[24px] items-center justify-center rounded-[6px] border-0 bg-transparent text-text-tertiary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.08] cursor-pointer transition-colors"
                >
                  {showToken ? (
                    <AdwEyeOffIcon size={15} />
                  ) : (
                    <AdwEyeIcon size={15} />
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleSaveToken()}
                disabled={isValidating}
                className="h-[34px] px-4 rounded-[9px] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white text-[13px] font-medium transition-colors cursor-pointer border-0 disabled:opacity-50 shrink-0"
              >
                {isValidating
                  ? t("settings.github.connecting")
                  : t("settings.github.connect")}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href="https://github.com/settings/tokens/new?scopes=gist&description=refrain-backup"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] text-adw-accent hover:underline"
              >
                <span>{t("settings.github.create_token_link")}</span>
                <AdwExternalLinkIcon size={13} />
              </a>

              {statusMessage && (
                <span
                  className={`inline-flex items-center gap-1.5 text-[12px] ${
                    status === "error"
                      ? "text-[#e01b24]"
                      : status === "success"
                        ? "text-adw-accent"
                        : "text-text-secondary"
                  }`}
                >
                  {status === "error" ? (
                    <AdwWarningIcon size={14} className="shrink-0" />
                  ) : status === "success" ? (
                    <AdwCheckIcon size={14} className="shrink-0" />
                  ) : null}
                  <span>{statusMessage}</span>
                </span>
              )}
            </div>
          </div>
        </SettingSection>
      )}

      {/* Cloud Actions Section */}
      {user && (
        <SettingSection label={t("settings.github.backups_section")}>
          <SettingRow
            title={t("settings.github.autosync_title")}
            description={t("settings.github.autosync_desc")}
            titleKey="settings.github.autosync_title"
            descKey="settings.github.autosync_desc"
            searchQuery={searchQuery}
            control={
              <ToggleSwitch
                checked={autoSync}
                onChange={setAutoSync}
                ariaLabel={t("settings.github.autosync_title")}
              />
            }
          />

          <SettingRow
            title={t("settings.github.restore_title")}
            titleKey="settings.github.restore_title"
            descKey="settings.github.restore_desc_merge"
            searchQuery={searchQuery}
            description={
              restoreMode === "merge"
                ? t("settings.github.restore_desc_merge")
                : t("settings.github.restore_desc_replace")
            }
            control={
              <SegmentedControl<RestoreMode>
                ariaLabel={t("settings.github.restore_title")}
                value={restoreMode}
                onChange={setRestoreMode}
                options={[
                  {
                    value: "merge",
                    label: t("settings.github.mode_merge"),
                  },
                  {
                    value: "replace",
                    label: t("settings.github.mode_replace"),
                  },
                ]}
              />
            }
          />

          <SettingRow
            title={t("settings.github.backup_title")}
            titleKey="settings.github.backup_title"
            descKey="settings.github.backup_desc_default"
            searchQuery={searchQuery}
            description={backupSubtitle}
            control={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction("restore")}
                  disabled={isSyncing}
                  className="h-[34px] px-3.5 rounded-[9px] bg-black/5 dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/[0.14] text-text-primary text-[13px] font-medium transition-colors cursor-pointer border-0 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <AdwDownloadIcon size={15} />
                  <span>{t("settings.github.restore_btn")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmAction("backup")}
                  disabled={isSyncing}
                  className="h-[34px] px-3.5 rounded-[9px] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white text-[13px] font-medium transition-colors cursor-pointer border-0 shadow-xs disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSyncing ? (
                    <AdwRefreshIcon size={15} className="animate-spin" />
                  ) : (
                    <AdwUploadIcon size={15} />
                  )}
                  <span>{t("settings.github.backup_btn")}</span>
                </button>
              </div>
            }
          />
        </SettingSection>
      )}

      {/* Local JSON File Fallback */}
      <SettingSection label={t("settings.github.local_file_section")}>
        <SettingRow
          title={t("settings.github.local_file_title")}
          description={t("settings.github.local_file_desc")}
          titleKey="settings.github.local_file_title"
          descKey="settings.github.local_file_desc"
          searchQuery={searchQuery}
          control={
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleImportFile(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSyncing}
                className="h-[34px] px-3.5 rounded-[9px] bg-black/5 dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/[0.14] text-text-primary text-[13px] font-medium transition-colors cursor-pointer border-0 disabled:opacity-50 flex items-center gap-1.5"
              >
                <AdwUploadIcon size={14} />
                <span>{t("settings.github.import_json")}</span>
              </button>
              <button
                type="button"
                onClick={handleExportFile}
                disabled={isSyncing}
                className="h-[34px] px-3.5 rounded-[9px] bg-black/5 dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/[0.14] text-text-primary text-[13px] font-medium transition-colors cursor-pointer border-0 disabled:opacity-50 flex items-center gap-1.5"
              >
                <AdwDownloadIcon size={14} />
                <span>{t("settings.github.export_json")}</span>
              </button>
            </div>
          }
        />
      </SettingSection>

      {/* GNOME AdwAlertDialog-style Confirmation Popup */}
      <Dialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open && !isSyncing) setConfirmAction(null);
        }}
        maxWidth={400}
      >
        <div className="flex flex-col px-[20px] pb-[20px]">
          <DialogHeader
            className="mb-[20px]"
            title={confirmTitle}
            description={confirmDescription}
          />
          <DialogActions>
            <DialogButton
              onClick={() => setConfirmAction(null)}
              disabled={isSyncing}
            >
              {t("common.cancel")}
            </DialogButton>
            <DialogButton
              variant={isDangerousConfirm ? "danger" : "primary"}
              loading={isSyncing}
              onClick={() => {
                if (confirmAction === "backup") {
                  void handleBackup(needsOverwriteConfirm);
                } else if (confirmAction === "restore") {
                  void handleRestore();
                }
              }}
            >
              {confirmButtonLabel}
            </DialogButton>
          </DialogActions>
        </div>
      </Dialog>
    </div>
  );
}
