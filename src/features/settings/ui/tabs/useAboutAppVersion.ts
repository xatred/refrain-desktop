import { useState, useEffect } from "react";
import { useToast } from "@/shared/ui";
import { useTranslation } from "@/languages";
import { APP_VERSION } from "@/shared/config/version";

export interface GitHubReleaseAsset {
  id: number;
  name: string;
  browser_download_url: string;
  size: number;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string;
  body: string;
  html_url: string;
  published_at: string;
  prerelease: boolean;
  assets: GitHubReleaseAsset[];
}

export type UpdateCheckResult =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "no-releases"; message: string }
  | { status: "latest"; version: string; message: string }
  | {
      status: "available";
      version: string;
      release: GitHubRelease;
      downloadUrl?: string;
      message: string;
    }
  | { status: "error"; message: string };

function cleanVersion(v: string): string {
  return v.replace(/^[vV]/, "").trim();
}

function compareVersions(v1: string, v2: string): number {
  const parts1 = cleanVersion(v1)
    .split(/[-.]/)
    .map((p) => parseInt(p, 10) || 0);
  const parts2 = cleanVersion(v2)
    .split(/[-.]/)
    .map((p) => parseInt(p, 10) || 0);
  const maxLen = Math.max(parts1.length, parts2.length);
  for (let i = 0; i < maxLen; i++) {
    const a = parts1[i] ?? 0;
    const b = parts2[i] ?? 0;
    if (a > b) return 1;
    if (a < b) return -1;
  }
  return 0;
}

const GITHUB_REPO = "xatred/refrain-desktop";

export function useAboutAppVersion() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [appVersion, setAppVersion] = useState(APP_VERSION);
  const [bundleInfo, setBundleInfo] = useState<{
    bundleVersion: string;
    isOta: boolean;
    sha256: string | null;
  } | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<string | null>(null);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult>({
    status: "idle",
  });

  useEffect(() => {
    if (window.refrainElectron) {
      window.refrainElectron
        .getAppVersion?.()
        .then((ver) => {
          if (ver) setAppVersion(ver);
        })
        .catch(() => {});

      window.refrainElectron
        .bundleGetStatus?.()
        .then((status) => {
          if (status) {
            setBundleInfo({
              bundleVersion: status.bundleVersion,
              isOta: status.isOta,
              sha256: status.sha256,
            });
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleCheckUpdates = async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    setUpdateResult({ status: "checking" });

    try {
      const response = await fetch(
        `https://api.github.com/repos/${GITHUB_REPO}/releases`,
        {
          headers: {
            Accept: "application/vnd.github.v3+json",
          },
        },
      );

      if (response.status === 404 || response.status === 403) {
        const msg =
          t("settings.about.no_releases") ||
          "Релизы GitHub не найдены либо репозиторий приватный";
        setUpdateResult({ status: "no-releases", message: msg });
        toast(msg, "info");
        return;
      }

      if (!response.ok) {
        const msg =
          t("settings.about.check_error_http", { status: response.status }) ||
          `Ошибка проверки обновлений (HTTP ${response.status})`;
        setUpdateResult({ status: "error", message: msg });
        toast(msg, "error");
        return;
      }

      const releases: GitHubRelease[] = await response.json();
      if (!Array.isArray(releases) || releases.length === 0) {
        const msg =
          t("settings.about.no_releases") ||
          "Релизы GitHub не найдены либо репозиторий приватный";
        setUpdateResult({ status: "no-releases", message: msg });
        toast(msg, "info");
        return;
      }

      const latestRelease = releases[0];
      const latestVer = cleanVersion(
        latestRelease.tag_name || latestRelease.name,
      );
      const currentVer = cleanVersion(bundleInfo?.bundleVersion || appVersion);

      const cmp = compareVersions(latestVer, currentVer);
      if (cmp <= 0) {
        const msg =
          t("settings.about.latest_version_toast", { version: currentVer }) ||
          `У вас установлена последняя версия (v${currentVer})`;
        setUpdateResult({
          status: "latest",
          version: currentVer,
          message: msg,
        });
        toast(msg, "checkmark");
      } else {
        // Find matching OS asset if available
        let downloadUrl = latestRelease.html_url;
        const os =
          typeof navigator !== "undefined"
            ? navigator.userAgent.toLowerCase()
            : "";
        if (os.includes("win")) {
          const exe = latestRelease.assets?.find((a) =>
            a.name.endsWith(".exe"),
          );
          if (exe) downloadUrl = exe.browser_download_url;
        } else if (os.includes("mac")) {
          const dmg = latestRelease.assets?.find((a) =>
            a.name.endsWith(".dmg"),
          );
          if (dmg) downloadUrl = dmg.browser_download_url;
        } else if (os.includes("linux")) {
          const appImage = latestRelease.assets?.find(
            (a) => a.name.endsWith(".AppImage") || a.name.endsWith(".deb"),
          );
          if (appImage) downloadUrl = appImage.browser_download_url;
        }

        const msg =
          t("settings.about.new_version_available", { version: latestVer }) ||
          `Доступна новая версия: v${latestVer}`;
        setUpdateResult({
          status: "available",
          version: latestVer,
          release: latestRelease,
          downloadUrl,
          message: msg,
        });
        toast(msg, "info");
      }
    } catch {
      const msg =
        t("settings.about.network_error") ||
        "Ошибка подключения к GitHub при проверке обновлений";
      setUpdateResult({
        status: "error",
        message: msg,
      });
      toast(msg, "error");
    } finally {
      setCheckingUpdate(false);
      const now = new Date();
      setLastCheckedTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      );
    }
  };

  const handleInstallUpdate = async () => {
    if (updateResult.status !== "available") return;
    const url = updateResult.downloadUrl || updateResult.release.html_url;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return {
    appVersion,
    bundleInfo,
    checkingUpdate,
    lastCheckedTime,
    updateResult,
    handleCheckUpdates,
    handleInstallUpdate,
  };
}
