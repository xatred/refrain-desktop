import { useState, type FormEvent } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AdwCheckIcon,
  AdwDownloadIcon,
  AdwExternalLinkIcon,
  AdwEyeIcon,
  AdwEyeOffIcon,
  AdwRefreshIcon,
  GithubBrandIcon,
  ThemeLogo,
  ToggleSwitch,
  useToast,
} from "@/shared/ui";
import { LOCALE_OPTIONS, useTranslation } from "@/languages";
import { cn, revealOriginFromEvent, revealThemeChange } from "@/shared/lib";
import WindowControls from "@/features/navigation/ui/WindowControls";
import { useWindowState } from "@/features/navigation/hooks/useWindowState";
import {
  AdwAppearanceIcon,
  AdwChevronLeftIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { ThemeCard } from "@/features/settings/ui/tabs/ThemeCard";
import { AccentColorPicker } from "@/features/settings/ui/tabs/AccentColorPicker";
import { SettingRow, SettingSection } from "@/features/settings/ui/controls";
import { useVisualModeStore } from "@/features/player/store/visualModeStore";
import { useGitHubSyncStore } from "@/features/github-sync/store/githubSyncStore";
import { useOnboardingStore } from "../store/onboardingStore";

const TOTAL_STEPS = 4;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const STEP_TRANSITION = {
  duration: 0.24,
  ease: EASE_OUT,
};

function StaggerItem({
  delay = 0,
  children,
  className,
}: {
  delay?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InitialSetupWizard() {
  const { t, locale, setLocale } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { isEdgeToEdge } = useWindowState();
  const { toast } = useToast();

  const { completeOnboarding, closeOnboarding } = useOnboardingStore();

  const coverAsBackground = useVisualModeStore((s) => s.coverAsBackground);
  const setCoverAsBackground = useVisualModeStore(
    (s) => s.setCoverAsBackground,
  );

  const {
    token: ghToken,
    user: ghUser,
    autoSync: ghAutoSync,
    cloudSummary,
    isValidating: ghValidating,
    isSyncing: ghSyncing,
    status: ghStatus,
    statusMessage: ghStatusMessage,
    setToken: setGhToken,
    setAutoSync: setGhAutoSync,
    verifyToken: verifyGhToken,
    restoreFromGitHub,
  } = useGitHubSyncStore();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const [ghInput, setGhInput] = useState(ghToken);
  const [showGhToken, setShowGhToken] = useState(false);

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, next));
    setDirection(clamped >= step ? 1 : -1);
    setStep(clamped);
  };

  const handleNext = () => {
    if (step >= TOTAL_STEPS - 1) {
      completeOnboarding();
      return;
    }
    goToStep(step + 1);
  };

  const handleConnectGitHub = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = ghInput.trim();
    if (!trimmed) return;
    setGhToken(trimmed);
    const ok = await verifyGhToken(trimmed);
    if (ok) {
      toast(t("settings.github.toast_connected"), "checkmark");
    } else {
      toast(
        useGitHubSyncStore.getState().statusMessage ||
          t("settings.github.toast_connect_failed"),
        "error",
      );
    }
  };

  const handleRestoreFromGitHub = async () => {
    const restored = await restoreFromGitHub(undefined, { mode: "merge" });
    if (restored) {
      toast(t("settings.github.toast_restore_success"), "checkmark");
    } else {
      toast(
        useGitHubSyncStore.getState().statusMessage ||
          t("settings.github.toast_restore_failed"),
        "error",
      );
    }
  };

  const progressFraction = (step + 1) / TOTAL_STEPS;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "app-shell-enter relative flex h-full w-full flex-col overflow-hidden bg-bg-canvas dark:bg-[#1e1e1e] text-text-primary select-none font-sans",
          isEdgeToEdge ? "rounded-none" : "rounded-item",
        )}
        style={isEdgeToEdge ? undefined : { clipPath: "inset(0 round 12px)" }}
      >
        {/* Top HeaderBar */}
        <header
          data-window-drag
          className="relative z-20 flex h-[48px] w-full shrink-0 items-center justify-between border-b border-black/[0.07] dark:border-white/[0.08] bg-[#ebebeb] dark:bg-[#242424] px-3"
        >
          <div className="flex w-[160px] items-center">
            <AnimatePresence mode="wait" initial={false}>
              {step > 0 ? (
                <motion.button
                  key="back-btn"
                  type="button"
                  data-no-window-drag
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => goToStep(step - 1)}
                  className="inline-flex h-[30px] items-center gap-1 rounded-[8px] border-0 bg-black/[0.05] dark:bg-white/[0.07] px-2.5 text-[12.5px] font-medium text-text-primary hover:bg-black/[0.09] dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
                >
                  <AdwChevronLeftIcon size={15} />
                  <span>{t("common.back")}</span>
                </motion.button>
              ) : (
                <motion.span
                  key="brand-label"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="pl-2 font-['Inter_Variable','Inter',sans-serif] text-[15px] font-bold tracking-tight text-text-primary"
                >
                  refrain
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Step Indicator Dots */}
          <div
            data-no-window-drag
            role="tablist"
            aria-label={t("onboarding.progress_label")}
            className="flex items-center gap-2"
          >
            {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
              const active = idx === step;
              return (
                <motion.button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${idx + 1} / ${TOTAL_STEPS}`}
                  onClick={() => goToStep(idx)}
                  animate={{
                    width: active ? 24 : 7,
                  }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className={cn(
                    "h-[7px] rounded-full border-0 p-0 cursor-pointer transition-colors duration-200",
                    active
                      ? "bg-adw-accent"
                      : idx < step
                        ? "bg-adw-accent/45 hover:bg-adw-accent/70"
                        : "bg-black/20 dark:bg-white/25 hover:bg-black/35 dark:hover:bg-white/40",
                  )}
                />
              );
            })}
          </div>

          <div
            data-no-window-drag
            className="flex w-[160px] items-center justify-end gap-2"
          >
            <AnimatePresence initial={false}>
              {step < TOTAL_STEPS - 1 && (
                <motion.button
                  key="skip-btn"
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  onClick={closeOnboarding}
                  className="h-[28px] rounded-[8px] border-0 bg-transparent px-2 text-[12px] font-medium text-text-secondary hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-text-primary transition-colors cursor-pointer"
                >
                  {t("onboarding.skip")}
                </motion.button>
              )}
            </AnimatePresence>
            <WindowControls bare isFullscreen={false} />
          </div>

          {/* Thin animated Adwaita progress bar along header border */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-transparent overflow-hidden">
            <motion.div
              className="h-full bg-adw-accent/80 origin-left"
              initial={false}
              animate={{ scaleX: progressFraction }}
              transition={{ duration: 0.32, ease: EASE_OUT }}
            />
          </div>
        </header>

        {/* Main Content Clamp */}
        <main
          data-no-window-drag
          className="relative flex-1 min-h-0 overflow-y-auto px-6 py-6 flex flex-col items-center justify-center"
        >
          <div className="w-full max-w-[520px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: direction * 26 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -26 }}
                transition={STEP_TRANSITION}
                className="flex flex-col items-center gap-5 w-full"
              >
                {step === 0 && (
                  <>
                    <div className="flex flex-col items-center text-center gap-4">
                      <div className="relative flex items-center justify-center">
                        <motion.div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-4 rounded-full bg-adw-accent/18 dark:bg-adw-accent/22 blur-2xl"
                          animate={{
                            opacity: [0.45, 0.85, 0.45],
                            scale: [0.92, 1.08, 0.92],
                          }}
                          transition={{
                            duration: 4.2,
                            repeat: Number.POSITIVE_INFINITY,
                            ease: "easeInOut",
                          }}
                        />
                        <motion.div
                          initial={{ opacity: 0, scale: 0.72, rotate: -10 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={{ duration: 0.42, ease: EASE_OUT }}
                          className="relative"
                        >
                          <ThemeLogo bare className="size-24" />
                        </motion.div>
                      </div>

                      <StaggerItem
                        delay={0.05}
                        className="flex min-h-[86px] flex-col items-center justify-center gap-1.5"
                      >
                        <h1 className="m-0 text-[26px] font-bold tracking-tight text-text-primary leading-tight">
                          {t("onboarding.welcome_title")}
                        </h1>
                        <p className="m-0 flex min-h-[44px] max-w-[440px] items-center justify-center text-[13.5px] leading-relaxed text-text-secondary">
                          {t("onboarding.welcome_subtitle")}
                        </p>
                      </StaggerItem>
                    </div>

                    <StaggerItem delay={0.12} className="w-full">
                      <SettingSection label={t("settings.language.label")}>
                        {LOCALE_OPTIONS.map((opt, idx) => {
                          const selected = locale === opt.value;
                          return (
                            <motion.button
                              key={opt.value}
                              type="button"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.24,
                                delay: 0.14 + idx * 0.045,
                                ease: EASE_OUT,
                              }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => setLocale(opt.value)}
                              className="flex w-full items-center justify-between px-4 py-3 border-0 bg-transparent text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                            >
                              <span className="text-[13.5px] font-medium text-text-primary">
                                {opt.label}
                              </span>
                              <span
                                className={cn(
                                  "flex size-[20px] items-center justify-center rounded-full border transition-colors",
                                  selected
                                    ? "border-adw-accent bg-adw-accent text-white"
                                    : "border-black/20 dark:border-white/25 bg-transparent",
                                )}
                              >
                                <AnimatePresence initial={false}>
                                  {selected && (
                                    <motion.span
                                      key="check"
                                      initial={{ scale: 0.4, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      exit={{ scale: 0.4, opacity: 0 }}
                                      transition={{
                                        duration: 0.18,
                                        ease: EASE_OUT,
                                      }}
                                      className="flex items-center justify-center"
                                    >
                                      <AdwCheckIcon size={12} />
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              </span>
                            </motion.button>
                          );
                        })}
                      </SettingSection>
                    </StaggerItem>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className="flex flex-col items-center text-center gap-2.5">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                        className="flex size-[52px] items-center justify-center rounded-[15px] border border-black/[0.07] dark:border-white/[0.08] bg-bg-surface dark:bg-[#242424] text-adw-accent shadow-xs"
                      >
                        <AdwAppearanceIcon size={26} />
                      </motion.div>
                      <StaggerItem
                        delay={0.04}
                        className="flex flex-col gap-1.5"
                      >
                        <h1 className="m-0 text-[23px] font-bold tracking-tight text-text-primary">
                          {t("onboarding.appearance_title")}
                        </h1>
                        <p className="m-0 max-w-[410px] text-[13px] leading-relaxed text-text-secondary">
                          {t("onboarding.appearance_subtitle")}
                        </p>
                      </StaggerItem>
                    </div>

                    <div className="w-full grid grid-cols-3 gap-3">
                      {(
                        [
                          {
                            value: "system",
                            label: t("settings.theme.system"),
                          },
                          { value: "light", label: t("settings.theme.light") },
                          { value: "dark", label: t("settings.theme.dark") },
                        ] as const
                      ).map((item, idx) => (
                        <motion.div
                          key={item.value}
                          className="w-full min-w-0"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.28,
                            delay: 0.08 + idx * 0.05,
                            ease: EASE_OUT,
                          }}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <ThemeCard
                            mode={item.value}
                            label={item.label}
                            active={theme === item.value}
                            onSelect={(event) =>
                              revealThemeChange(
                                () => setTheme(item.value),
                                revealOriginFromEvent(event),
                              )
                            }
                          />
                        </motion.div>
                      ))}
                    </div>

                    <StaggerItem delay={0.2} className="w-full">
                      <SettingSection>
                        <SettingRow
                          title={t("settings.appearance.accent_title")}
                          description={t("settings.appearance.accent_desc")}
                          control={<AccentColorPicker />}
                        />
                        <SettingRow
                          title={t(
                            "settings.appearance.cover_background_title",
                          )}
                          description={t(
                            "settings.appearance.cover_background_desc",
                          )}
                          control={
                            <ToggleSwitch
                              checked={coverAsBackground}
                              onChange={setCoverAsBackground}
                            />
                          }
                        />
                      </SettingSection>
                    </StaggerItem>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="flex flex-col items-center text-center gap-2.5">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                        className="flex size-[52px] items-center justify-center rounded-[15px] border border-black/[0.07] dark:border-white/[0.08] bg-bg-surface dark:bg-[#242424] text-text-primary shadow-xs"
                      >
                        <GithubBrandIcon size={26} />
                      </motion.div>
                      <StaggerItem
                        delay={0.04}
                        className="flex flex-col gap-1.5"
                      >
                        <h1 className="m-0 text-[23px] font-bold tracking-tight text-text-primary">
                          {t("onboarding.github_step_title")}
                        </h1>
                        <p className="m-0 max-w-[420px] text-[13px] leading-relaxed text-text-secondary">
                          {t("onboarding.github_step_subtitle")}
                        </p>
                      </StaggerItem>
                    </div>

                    <StaggerItem delay={0.1} className="w-full">
                      <SettingSection>
                        <div className="flex flex-col gap-3 p-4">
                          <form
                            onSubmit={(e) => void handleConnectGitHub(e)}
                            className="flex items-center gap-2"
                          >
                            <div className="relative flex-1 flex items-center">
                              <input
                                type={showGhToken ? "text" : "password"}
                                value={ghInput}
                                onChange={(e) => setGhInput(e.target.value)}
                                placeholder="ghp_... / github_pat_..."
                                className="w-full h-[36px] rounded-[10px] bg-black/[0.04] dark:bg-[#1a1a1a] border border-black/[0.08] dark:border-white/[0.09] pl-3 pr-9 text-[13px] font-mono text-text-primary placeholder:text-text-tertiary outline-none focus:border-adw-accent transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowGhToken((v) => !v)}
                                aria-label={
                                  showGhToken
                                    ? t("settings.github.hide_token")
                                    : t("settings.github.show_token")
                                }
                                className="absolute right-2 flex h-[24px] w-[24px] items-center justify-center rounded-[6px] border-0 bg-transparent text-text-tertiary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.08] cursor-pointer transition-colors"
                              >
                                {showGhToken ? (
                                  <AdwEyeOffIcon size={15} />
                                ) : (
                                  <AdwEyeIcon size={15} />
                                )}
                              </button>
                            </div>
                            <motion.button
                              type="submit"
                              whileTap={{ scale: 0.97 }}
                              disabled={
                                !ghInput.trim() || ghValidating || ghSyncing
                              }
                              className="h-[36px] rounded-[10px] border-0 bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active px-4 text-[13px] font-medium text-white disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors"
                            >
                              {ghValidating && (
                                <AdwRefreshIcon
                                  size={14}
                                  className="animate-spin"
                                />
                              )}
                              <span>{t("settings.github.connect")}</span>
                            </motion.button>
                          </form>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <a
                              href="https://github.com/settings/tokens/new?scopes=gist&description=refrain-backup"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[12px] text-adw-accent hover:underline"
                            >
                              <span>
                                {t("settings.github.create_token_link")}
                              </span>
                              <AdwExternalLinkIcon size={13} />
                            </a>
                            {ghStatusMessage && (
                              <span
                                className={cn(
                                  "text-[12px]",
                                  ghStatus === "error"
                                    ? "text-[#e01b24]"
                                    : ghStatus === "success"
                                      ? "text-adw-accent"
                                      : "text-text-secondary",
                                )}
                              >
                                {ghStatusMessage}
                              </span>
                            )}
                          </div>
                        </div>

                        <AnimatePresence initial={false}>
                          {ghUser && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: EASE_OUT }}
                              className="overflow-hidden divide-y divide-border-primary/30 dark:divide-white/[0.05]"
                            >
                              <SettingRow
                                title={t("settings.github.autosync_title")}
                                description={t("settings.github.autosync_desc")}
                                control={
                                  <ToggleSwitch
                                    checked={ghAutoSync}
                                    onChange={setGhAutoSync}
                                  />
                                }
                              />

                              <SettingRow
                                title={t("settings.github.restore_title")}
                                description={
                                  cloudSummary
                                    ? t("settings.github.cloud_snapshot_line", {
                                        tracks: cloudSummary.tracksCount,
                                        playlists: cloudSummary.playlistsCount,
                                        albums: cloudSummary.albumsCount,
                                        artists: cloudSummary.artistsCount,
                                        date: new Date(
                                          cloudSummary.updatedAt,
                                        ).toLocaleString(),
                                      })
                                    : t("onboarding.github_no_snapshot")
                                }
                                control={
                                  <button
                                    type="button"
                                    disabled={!cloudSummary || ghSyncing}
                                    onClick={() =>
                                      void handleRestoreFromGitHub()
                                    }
                                    className="inline-flex h-[32px] items-center gap-1.5 rounded-[8px] border-0 bg-black/[0.06] dark:bg-white/[0.08] px-3 text-[12.5px] font-medium text-text-primary hover:bg-black/10 dark:hover:bg-white/[0.14] disabled:opacity-45 cursor-pointer transition-colors"
                                  >
                                    {ghSyncing ? (
                                      <AdwRefreshIcon
                                        size={14}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <AdwDownloadIcon size={14} />
                                    )}
                                    <span>
                                      {t("settings.github.restore_btn")}
                                    </span>
                                  </button>
                                }
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </SettingSection>
                    </StaggerItem>
                  </>
                )}

                {step === 3 && (
                  <div className="flex flex-col items-center text-center gap-4 py-4">
                    <div className="relative flex items-center justify-center">
                      <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-5 rounded-full bg-adw-accent/18 dark:bg-adw-accent/22 blur-2xl"
                        animate={{
                          opacity: [0.45, 0.85, 0.45],
                          scale: [0.92, 1.08, 0.92],
                        }}
                        transition={{
                          duration: 3.8,
                          repeat: Number.POSITIVE_INFINITY,
                          ease: "easeInOut",
                        }}
                      />
                      <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-full border-2 border-adw-accent/60"
                        initial={{ scale: 0.75, opacity: 0.85 }}
                        animate={{ scale: 1.55, opacity: 0 }}
                        transition={{ duration: 0.9, ease: EASE_OUT }}
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.75 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.36, ease: EASE_OUT }}
                        className="relative"
                      >
                        <ThemeLogo bare className="size-24" />
                      </motion.div>
                      <motion.span
                        initial={{ scale: 0, rotate: -25 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 22,
                          delay: 0.12,
                        }}
                        className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-adw-accent text-white ring-2 ring-bg-canvas dark:ring-[#1e1e1e]"
                      >
                        <AdwCheckIcon size={16} />
                      </motion.span>
                    </div>

                    <StaggerItem delay={0.1}>
                      <h1 className="m-0 text-[26px] font-bold tracking-tight text-text-primary">
                        {t("onboarding.ready_title")}
                      </h1>
                    </StaggerItem>
                    <StaggerItem delay={0.16}>
                      <p className="m-0 max-w-[380px] text-[13.5px] leading-relaxed text-text-secondary">
                        {t("onboarding.ready_subtitle")}
                      </p>
                    </StaggerItem>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Bottom Action Bar */}
        <footer
          data-no-window-drag
          className="shrink-0 border-t border-black/[0.07] dark:border-white/[0.08] bg-[#ebebeb]/70 dark:bg-[#242424] px-6 py-3"
        >
          <div className="mx-auto flex w-full max-w-[520px] items-center justify-between">
            <span className="text-[12px] text-text-tertiary">
              {t("onboarding.step_counter", {
                current: step + 1,
                total: TOTAL_STEPS,
              })}
            </span>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              className="h-[36px] min-w-[176px] rounded-full border-0 bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active px-5 text-[13.5px] font-semibold text-white shadow-xs transition-colors cursor-pointer flex items-center justify-center overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={
                    step === 0
                      ? "start"
                      : step === TOTAL_STEPS - 1
                        ? "finish"
                        : "next"
                  }
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                >
                  {step === 0
                    ? t("onboarding.start_setup")
                    : step === TOTAL_STEPS - 1
                      ? t("onboarding.finish_setup")
                      : t("onboarding.next")}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default InitialSetupWizard;
