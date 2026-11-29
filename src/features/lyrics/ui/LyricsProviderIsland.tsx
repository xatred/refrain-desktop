import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AdwLyricsIcon,
  AdwClockIcon,
  AdwCheckIcon,
  AdwChevronDownIcon,
  AdwRefreshIcon,
  AdwMinusIcon,
  AdwAddIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { useLyricsStore } from "../store/lyricsStore";
import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";

function formatOffsetBadge(ms: number): string {
  if (ms === 0) return "0.0s";
  const sign = ms > 0 ? "+" : "";
  const abs = Math.abs(ms);
  if (abs % 100 === 0) {
    return `${sign}${(ms / 1000).toFixed(1)}s`;
  }
  return `${sign}${(ms / 1000).toFixed(2)}s`;
}

function formatProviderName(provider: string): string {
  if (!provider) return "";
  const lower = provider.toLowerCase().trim();
  if (lower === "lrclib") return "LRCLIB";
  if (lower === "polaris") return "Polaris";
  if (lower === "polaris mono" || lower === "polaris_mono")
    return "Polaris Mono";
  if (lower === "unison") return "Unison";
  if (lower === "wordly") return "Wordly";
  if (lower === "refrain" || lower === "refrain atlas") {
    return "refrain";
  }
  if (lower === "local") return "Local";
  if (lower === "embedded") return "ID3 Tag";
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}

export function LyricsProviderIsland() {
  const { locale } = useTranslation();
  const {
    availableProviders,
    activeProvider,
    selectProvider,
    braccatoLyrics,
    rawFormat,
    offsetMs,
    adjustOffset,
    resetOffset,
  } = useLyricsStore();

  const providerSectionTitle =
    locale === "ru" ? "Источник текста" : "Lyrics source";

  const offsetSectionTitle =
    locale === "ru" ? "Смещение текста" : "Lyrics offset";

  const resetLabel = locale === "ru" ? "Сброс" : "Reset";

  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isCurrentPlain =
    rawFormat === "plain" ||
    (braccatoLyrics.length > 0 &&
      braccatoLyrics.every(
        (l) => (l.startTimeMs ?? 0) === 0 && (l.durationMs ?? 0) === 0,
      ));

  // Deduplicate providers so multiple alias entries don't duplicate
  const uniqueProviders = availableProviders.reduce<typeof availableProviders>(
    (acc, item) => {
      const formatted = formatProviderName(item.provider);
      if (
        !acc.some(
          (existing) => formatProviderName(existing.provider) === formatted,
        )
      ) {
        acc.push(item);
      }
      return acc;
    },
    [],
  );

  const minProviders = braccatoLyrics.length > 0 ? 1 : 2;
  if (uniqueProviders.length < minProviders) {
    return null;
  }

  const currentIndex = Math.max(
    0,
    uniqueProviders.findIndex((p) => p.provider === activeProvider),
  );
  const currentProvider = uniqueProviders[currentIndex] ?? uniqueProviders[0];
  const hasMultiple = uniqueProviders.length > 1;

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center pointer-events-auto select-none"
    >
      {/* Unified Compact Libadwaita Action Pill */}
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        className={cn(
          "flex items-center gap-2 h-[30px] px-3 rounded-full text-[12.5px] font-medium text-white backdrop-blur-xl transition-all shadow-lg cursor-pointer active:scale-95",
          menuOpen
            ? "bg-white/[0.2] border border-white/[0.2] shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_0.5px_0_rgba(255,255,255,0.2)]"
            : "bg-white/[0.1] hover:bg-white/[0.18] active:bg-white/[0.08] border border-white/[0.12]",
        )}
      >
        <AdwLyricsIcon className="w-3.5 h-3.5 text-white/80 shrink-0" />
        <span className="truncate max-w-[120px]">
          {formatProviderName(currentProvider.provider)}
        </span>

        {offsetMs !== 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold tabular-nums">
            {formatOffsetBadge(offsetMs)}
          </span>
        )}

        <AdwChevronDownIcon
          size={13}
          className={cn(
            "text-white/50 transition-transform duration-150 shrink-0",
            menuOpen && "rotate-180",
          )}
        />
      </button>

      {/* Libadwaita Combined Menu Popover */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[246px] rounded-[18px] bg-black/40 backdrop-blur-[34px] backdrop-saturate-[165%] border border-white/[0.13] shadow-[0_18px_48px_rgba(0,0,0,0.52),inset_0_0.5px_0_rgba(255,255,255,0.14)] p-3.5 z-50 flex flex-col gap-3 text-white"
          >
            {/* Section 1: Provider selection */}
            {hasMultiple && (
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50 px-1 select-none">
                  {providerSectionTitle}
                </span>
                <div className="flex flex-col gap-0.5">
                  {uniqueProviders.map((option) => {
                    const isActive =
                      option.provider === currentProvider.provider ||
                      formatProviderName(option.provider) ===
                        formatProviderName(currentProvider.provider);
                    return (
                      <button
                        key={option.provider}
                        type="button"
                        onClick={() => {
                          selectProvider(option.provider);
                          setMenuOpen(false);
                        }}
                        className={cn(
                          "flex items-center justify-between gap-2 w-full px-2.5 py-2 rounded-[9px] text-[13px] transition-colors border-none cursor-pointer text-left select-none font-sans",
                          isActive
                            ? "bg-white/[0.14] text-white font-medium"
                            : "bg-transparent text-white/75 hover:bg-white/[0.08] hover:text-white font-normal",
                        )}
                      >
                        <span className="truncate">
                          {formatProviderName(option.provider)}
                        </span>
                        {isActive && (
                          <AdwCheckIcon
                            size={14}
                            className="text-white shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Divider if both sections shown */}
            {hasMultiple && !isCurrentPlain && (
              <div className="h-px bg-white/[0.08] my-0.5" />
            )}

            {/* Section 2: Offset / Sync Stepper */}
            {!isCurrentPlain && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-1.5">
                    <AdwClockIcon className="h-3.5 w-3.5 text-white/75 shrink-0" />
                    <span className="text-[12px] font-medium text-white/90">
                      {offsetSectionTitle}
                    </span>
                  </div>
                  {offsetMs !== 0 && (
                    <button
                      type="button"
                      onClick={resetOffset}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium text-white/80 hover:text-white hover:bg-white/15 border-none bg-transparent cursor-pointer transition-colors"
                    >
                      <AdwRefreshIcon size={11} />
                      <span>{resetLabel}</span>
                    </button>
                  )}
                </div>

                {/* AdwSpinRow Stepper */}
                <div className="flex items-center justify-between bg-white/[0.07] rounded-[10px] p-1 border border-white/[0.09]">
                  <button
                    type="button"
                    onClick={() => adjustOffset(-100)}
                    aria-label="-0.1s"
                    title="-0.1s"
                    className="size-[28px] rounded-[7px] flex items-center justify-center text-white/75 hover:text-white hover:bg-white/[0.12] active:scale-95 transition-all border-none bg-transparent cursor-pointer shrink-0"
                  >
                    <AdwMinusIcon size={14} />
                  </button>

                  <span className="text-[13.5px] font-semibold text-white px-2 tabular-nums select-none tracking-normal font-sans">
                    {formatOffsetBadge(offsetMs)}
                  </span>

                  <button
                    type="button"
                    onClick={() => adjustOffset(100)}
                    aria-label="+0.1s"
                    title="+0.1s"
                    className="size-[28px] rounded-[7px] flex items-center justify-center text-white/75 hover:text-white hover:bg-white/[0.12] active:scale-95 transition-all border-none bg-transparent cursor-pointer shrink-0"
                  >
                    <AdwAddIcon size={14} />
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                  {[-500, -200, 200, 500].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => adjustOffset(delta)}
                      className="h-[28px] rounded-[8px] bg-white/[0.06] hover:bg-white/[0.13] active:bg-white/[0.20] text-white/85 hover:text-white text-[11.5px] font-medium tabular-nums transition-all active:scale-95 text-center border border-white/[0.08] cursor-pointer font-sans"
                    >
                      {delta > 0 ? `+${delta / 1000}s` : `${delta / 1000}s`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
