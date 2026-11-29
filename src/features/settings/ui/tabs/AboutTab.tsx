import { useMemo, useRef, useState } from "react";
import {
  AdwBugIcon,
  AdwChevronDownIcon,
  AdwDocumentIcon,
  AdwExternalLinkIcon,
  AdwRefreshIcon,
  AdwShieldIcon,
  ThemeLogo,
} from "@/shared/ui";
import { useTranslation, getTranslationsForAllLocales } from "@/languages";
import { useDebugMenuStore } from "@/features/debug";
import { useUpdaterStore } from "@/features/updater";
import { SettingRow, SettingSection } from "../controls";
import { AboutTabLinks } from "./AboutTabLinks";
import { useAboutAppVersion } from "./useAboutAppVersion";

function openUrl(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function AboutLinkRow({
  icon,
  title,
  description,
  url,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  url: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openUrl(url)}
      className="w-full text-left bg-transparent border-0 p-0 cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors block"
    >
      <SettingRow
        icon={icon}
        title={title}
        description={description}
        control={
          <AdwExternalLinkIcon
            size={16}
            className="text-text-tertiary shrink-0"
          />
        }
      />
    </button>
  );
}

export function AboutTab({ searchQuery }: { searchQuery?: string }) {
  const { t } = useTranslation();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const versionClicksRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });
  const openDebugMenu = useDebugMenuStore((s) => s.openDebugMenu);

  const handleVersionTap = () => {
    const now = Date.now();
    if (now - versionClicksRef.current.lastAt > 2000) {
      versionClicksRef.current.count = 0;
    }
    versionClicksRef.current.lastAt = now;
    versionClicksRef.current.count += 1;
    if (versionClicksRef.current.count >= 5) {
      versionClicksRef.current.count = 0;
      openDebugMenu();
    }
  };
  const {
    appVersion,
    checkingUpdate,
    updateResult,
    handleCheckUpdates,
    handleInstallUpdate,
  } = useAboutAppVersion();
  const updaterStatus = useUpdaterStore((s) => s.status);
  const updaterInfo = useUpdaterStore((s) => s.updateInfo);
  const openUpdaterDialog = useUpdaterStore((s) => s.openDialog);
  const installUpdaterUpdate = useUpdaterStore((s) => s.installUpdate);

  const isMatch = useMemo(() => {
    if (!searchQuery?.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const searchableKeys = [
      "settings.about.tagline",
      "settings.about.updates_title",
      "settings.about.build_info",
      "settings.about.check_updates",
      "settings.about.privacy_policy",
      "settings.about.license_title",
      "settings.about.report_issue",
    ];
    return searchableKeys.some((k) =>
      getTranslationsForAllLocales(k).some((txt) =>
        txt.toLowerCase().includes(q),
      ),
    );
  }, [searchQuery]);

  if (!isMatch) return null;

  const isUpdaterAvailable =
    updaterStatus === "available" || updaterStatus === "downloaded";
  const isAvailable = updateResult.status === "available" || isUpdaterAvailable;
  const displayVersion = `v${appVersion}`;

  const onUpdateClick = () => {
    if (updaterStatus === "downloaded") {
      void installUpdaterUpdate();
    } else if (updaterStatus === "available") {
      openUpdaterDialog();
    } else {
      handleInstallUpdate();
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full py-1">
      {/* Full-width Hero Banner */}
      <div className="relative overflow-hidden rounded-[20px] bg-white dark:bg-[#242424] border border-black/[0.06] dark:border-white/[0.08] w-full shadow-sm flex flex-col">
        {/* Soft centered ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[220px] w-[440px] rounded-full bg-adw-accent/[0.12] dark:bg-adw-accent/[0.16] blur-3xl"
        />

        <div className="relative px-6 py-7 flex flex-col items-center text-center">
          {/* Centered App Logo with transparent background */}
          <div className="relative w-[82px] h-[82px] mb-3 flex items-center justify-center select-none">
            <ThemeLogo bare className="w-[82px] h-[82px]" />
          </div>

          {/* App Name + Adwaita Version Pill */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <h2 className="text-[26px] font-bold text-text-primary tracking-tight lowercase m-0 leading-none select-none">
              refrain
            </h2>
            <span
              onClick={handleVersionTap}
              className="inline-flex items-center rounded-full bg-adw-accent/12 dark:bg-adw-accent/20 border border-adw-accent/25 px-2.5 py-0.5 text-[12px] font-semibold text-adw-accent select-none"
            >
              {displayVersion}
            </span>
          </div>

          {/* Tagline */}
          <p className="m-0 mb-5 max-w-[440px] text-[13px] leading-relaxed text-text-secondary text-balance">
            {t("settings.about.tagline")}
          </p>

          {/* Actions Row: Update CTA + Links */}
          <div className="flex flex-col items-center gap-3">
            {isAvailable ? (
              <button
                type="button"
                onClick={onUpdateClick}
                className="flex h-[38px] items-center justify-center rounded-[11px] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active px-7 text-[13.5px] font-medium text-white transition-all cursor-pointer border-0 shadow-sm active:scale-[0.98] select-none"
              >
                <span>
                  {t("settings.about.update") ||
                    t("settings.about.install_update") ||
                    "Update"}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheckUpdates}
                disabled={checkingUpdate}
                className="flex h-[38px] items-center justify-center gap-2 rounded-[11px] bg-black/5 hover:bg-black/10 active:bg-black/15 dark:bg-[#e4e4e4] dark:hover:bg-[#d8d8d8] text-text-primary dark:text-[#181818] px-5 text-[13px] font-medium transition-all cursor-pointer border border-black/5 dark:border-transparent shadow-xs disabled:opacity-50 active:scale-[0.98] select-none"
              >
                <AdwRefreshIcon
                  size={15}
                  className={checkingUpdate ? "animate-spin" : undefined}
                />
                <span>
                  {checkingUpdate
                    ? t("settings.about.checking_updates") || "Checking…"
                    : t("settings.about.check_updates") || "Check for updates"}
                </span>
              </button>
            )}

            <AboutTabLinks />

            {/* Status Message */}
            {updateResult.status === "latest" && (
              <span className="text-[11.5px] text-adw-accent font-medium text-center">
                {updateResult.message}
              </span>
            )}
            {(updateResult.status === "available" || isUpdaterAvailable) && (
              <span className="text-[11.5px] text-text-primary font-semibold text-center">
                {updateResult.status === "available"
                  ? updateResult.message
                  : t("settings.about.new_version_available", {
                      version: updaterInfo?.version ?? "",
                    }) ||
                    `Доступна новая версия: v${updaterInfo?.version ?? ""}`}
              </span>
            )}
            {updateResult.status === "error" && (
              <span className="text-[11.5px] text-rose-500 font-medium text-center">
                {updateResult.message}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Legal & Privacy Section */}
      <SettingSection>
        <div>
          <button
            type="button"
            onClick={() => setPrivacyOpen((prev) => !prev)}
            aria-expanded={privacyOpen}
            className="w-full text-left bg-transparent border-0 p-0 cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors block"
          >
            <SettingRow
              icon={<AdwShieldIcon size={19} />}
              title={t("settings.about.privacy_policy")}
              description={t("settings.about.privacy_policy_desc")}
              control={
                <AdwChevronDownIcon
                  size={16}
                  className={`text-text-tertiary shrink-0 transition-transform duration-150 ${
                    privacyOpen ? "rotate-180" : ""
                  }`}
                />
              }
            />
          </button>
          {privacyOpen && (
            <div className="px-4 pb-3.5 pt-0.5 text-[12px] leading-relaxed text-text-secondary border-t border-black/[0.04] dark:border-white/[0.04] bg-black/[0.02] dark:bg-white/[0.02]">
              <p className="m-0 pt-2.5">
                {t("settings.about.privacy_policy_details")}
              </p>
            </div>
          )}
        </div>

        <AboutLinkRow
          icon={<AdwDocumentIcon size={19} />}
          title={t("settings.about.license_title")}
          description={t("settings.about.license_notice")}
          url="https://github.com/xatred/refrain-desktop/blob/main/LICENSE"
        />

        <AboutLinkRow
          icon={<AdwBugIcon size={19} />}
          title={t("settings.about.report_issue")}
          description={t("settings.about.report_issue_desc")}
          url="https://github.com/xatred/refrain-desktop/issues"
        />
      </SettingSection>
    </div>
  );
}
