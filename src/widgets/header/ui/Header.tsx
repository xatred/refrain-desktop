import { forwardRef, memo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SearchIcon } from "@/features/navigation/ui/WindowControlIcons";
import WindowControls from "@/features/navigation/ui/WindowControls";
import { useOfflineModeStore } from "@/features/connectivity";
import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";

export interface HeaderProps {
  searchOpen?: boolean;
  onSearchToggle?: () => void;
  className?: string;
}

export const Header = forwardRef<HTMLElement, HeaderProps>(function Header(
  { searchOpen, onSearchToggle, className },
  ref,
) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const offline = useOfflineModeStore((state) => state.offline);
  const pathname = location.pathname;

  const isHome = pathname === "/";
  const isLibrary = pathname.startsWith("/library");
  const isSettings = pathname === "/settings";

  return (
    <header
      ref={ref}
      data-window-drag
      className={cn(
        "relative z-45 w-full shrink-0 select-none bg-[#ebebeb] dark:bg-[#242424] text-text-primary h-[48px] px-3 flex items-center justify-between border-b border-black/[0.07] dark:border-white/[0.08]",
        className,
      )}
    >
      {/* Left side: Refrain app title in GNOME Inter Bold */}
      <div className="flex items-center pl-2 w-[160px]">
        <button
          type="button"
          data-no-window-drag
          onClick={() => navigate("/")}
          aria-label={t("navigation.home") || "Главная"}
          className="border-0 bg-transparent p-0 flex items-center cursor-pointer transition-all hover:opacity-75 active:scale-95 select-none"
        >
          <span className="font-['Inter_Variable','Inter',sans-serif] font-bold text-[16px] tracking-tight text-text-primary">
            refrain
          </span>
        </button>
      </div>

      {/* Center: AdwViewSwitcher (Главная / Библиотека / Настройки) */}
      <div
        data-no-window-drag
        className="flex items-center bg-black/5 dark:bg-[#2e2e2e] p-[3px] rounded-[10px] border border-border-primary/50 shadow-inner"
      >
        <button
          type="button"
          onClick={() => navigate("/")}
          className={cn(
            "px-4 py-1 rounded-[7px] text-[13px] font-medium transition-all cursor-pointer border-0 select-none",
            isHome
              ? "bg-white dark:bg-[#3e3e3e] text-text-primary shadow-sm font-semibold"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.04]",
          )}
        >
          {t("navigation.home") || "Главная"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/library")}
          className={cn(
            "px-4 py-1 rounded-[7px] text-[13px] font-medium transition-all cursor-pointer border-0 select-none",
            isLibrary
              ? "bg-white dark:bg-[#3e3e3e] text-text-primary shadow-sm font-semibold"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.04]",
          )}
        >
          {t("navigation.library") || "Библиотека"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/settings")}
          className={cn(
            "px-4 py-1 rounded-[7px] text-[13px] font-medium transition-all cursor-pointer border-0 select-none",
            isSettings
              ? "bg-white dark:bg-[#3e3e3e] text-text-primary shadow-sm font-semibold"
              : "bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.04]",
          )}
        >
          {t("navigation.settings") || "Настройки"}
        </button>
      </div>

      {/* Right: Search button + GNOME Libadwaita Window Controls */}
      <div
        data-no-window-drag
        className="flex items-center gap-[10px] shrink-0 pr-0.5"
      >
        <button
          type="button"
          onClick={onSearchToggle}
          disabled={offline}
          aria-label={t("navigation.search") || "Поиск"}
          title={
            offline
              ? t("offline.search_unavailable") ||
                "Поиск недоступен в офлайн-режиме"
              : t("navigation.search") || "Поиск"
          }
          className={cn(
            "h-[28px] w-[28px] flex items-center justify-center rounded-full border-0 transition-colors text-text-primary",
            offline
              ? "opacity-35 cursor-not-allowed bg-transparent"
              : searchOpen
                ? "cursor-pointer bg-black/10 dark:bg-white/20"
                : "cursor-pointer bg-transparent hover:bg-black/5 dark:hover:bg-white/[0.08]",
          )}
        >
          <SearchIcon size={18} />
        </button>

        <WindowControls bare isFullscreen={false} />
      </div>
    </header>
  );
});

export default memo(Header);
