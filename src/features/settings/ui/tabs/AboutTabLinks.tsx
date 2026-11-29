import { Earth2Line, GithubFill, TelegramFill } from "@mingcute/react";
import { useTranslation } from "@/languages";

const openUrl = (url: string) =>
  window.open(url, "_blank", "noopener,noreferrer");

export function AboutTabLinks() {
  const { t } = useTranslation();
  const buttonClass =
    "flex h-[36px] items-center gap-2 rounded-[12px] bg-black/5 hover:bg-black/10 active:bg-black/15 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] px-4 text-[13px] font-medium text-text-primary transition-all cursor-pointer border border-black/5 dark:border-white/[0.05] active:scale-95 shadow-xs select-none";

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <button
        type="button"
        onClick={() => openUrl("https://tryrefrain.pages.dev")}
        className={buttonClass}
      >
        <Earth2Line size={16} />
        <span>{t("settings.about.website") || "Website"}</span>
      </button>

      <button
        type="button"
        onClick={() => openUrl("https://t.me/refrain_app")}
        className={buttonClass}
      >
        <TelegramFill size={16} />
        <span>{t("settings.about.telegram") || "Channel"}</span>
      </button>

      <button
        type="button"
        onClick={() => openUrl("https://github.com/xatred/refrain-desktop")}
        className={buttonClass}
      >
        <GithubFill size={16} />
        <span>{t("settings.about.github") || "GitHub"}</span>
      </button>
    </div>
  );
}
