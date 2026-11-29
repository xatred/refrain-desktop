import { AnimatePresence, motion } from "framer-motion";
import type { TouchpadSwipeIndicatorState } from "../hooks/useTouchpadNavigation";

interface TouchpadSwipeIndicatorProps {
  indicator: TouchpadSwipeIndicatorState | null;
}

export function TouchpadSwipeIndicator({
  indicator,
}: TouchpadSwipeIndicatorProps) {
  const isBack = indicator?.direction === "back";
  const progress = indicator?.progress ?? 0;
  const active = Boolean(indicator && (indicator.triggered || progress >= 1));
  const slideOffsetPx = isBack ? (progress - 1) * 14 : (1 - progress) * 14;

  return (
    <AnimatePresence>
      {indicator && (
        <motion.div
          key={indicator.direction}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{
            opacity: Math.min(1, 0.45 + progress * 0.55),
            scale: active ? 1.06 : 1,
          }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 z-[65] ${
            isBack ? "left-3" : "right-3"
          }`}
        >
          <div
            style={{ transform: `translate3d(${slideOffsetPx}px, 0, 0)` }}
            className={`flex h-[40px] w-[40px] items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-colors duration-150 ${
              active
                ? "bg-adw-accent text-white border-transparent"
                : "bg-white/90 dark:bg-[#2c2c2e]/95 text-text-primary border-black/[0.1] dark:border-white/[0.12]"
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {isBack ? (
                <polyline points="15 18 9 12 15 6" />
              ) : (
                <polyline points="9 18 15 12 9 6" />
              )}
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
