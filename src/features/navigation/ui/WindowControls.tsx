import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";
import { useWindowAnimationStore } from "@/shared/ui";
import { useWindowState } from "../hooks/useWindowState";
import { CloseIcon, MaximizeIcon, MinimizeIcon } from "./WindowControlIcons";

export const WINDOW_CONTROLS_LAYOUT_ID = "window-controls-pill";
export const WINDOW_CONTROLS_MORPH = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1],
} as const;

export interface WindowControlsProps {
  className?: string;
  variant?: "default" | "glass" | "island";
  style?: React.CSSProperties;
  isFullscreen?: boolean;
  embedded?: boolean;
  bare?: boolean;
}

// the window goes away right under the cursor (minimize / into the overlay), so
// chromium never sees the pointer leave and the button keeps its hover look when the
// window comes back. while this flag is on the control buttons drop their hover
// highlight; it clears on the first real mouse move after the window is back.
function suppressStaleHover() {
  const root = document.documentElement;
  root.setAttribute("data-hover-reset", "");
  (document.activeElement as HTMLElement | null)?.blur?.();
  let wentAway = false;
  const clear = () => root.removeAttribute("data-hover-reset");
  const onAway = () => {
    wentAway = true;
  };
  const onBack = () => {
    if (!wentAway) return;
    window.removeEventListener("blur", onAway);
    window.removeEventListener("focus", onBack);
    document.removeEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", clear, { once: true });
  };
  const onVisibility = () => (document.hidden ? onAway() : onBack());
  window.addEventListener("blur", onAway);
  window.addEventListener("focus", onBack);
  document.addEventListener("visibilitychange", onVisibility);
}

export default function WindowControls({
  className = "",
  style,
  embedded = false,
  bare = false,
}: WindowControlsProps) {
  const { t } = useTranslation();
  const { isFullScreen: isWindowFullScreen, isMaximized: isWindowMaximized } =
    useWindowState();

  const isHyprland = window.refrainElectron?.isHyprland ?? false;
  const isMinimizeDisabled = isWindowFullScreen || isHyprland;

  const handleMinimize = () => {
    // macos fullscreen spaces and hyprland tiling wm prohibit/ignore minimizing
    if (isWindowFullScreen || isHyprland) return;
    suppressStaleHover();
    useWindowAnimationStore.getState().triggerMinimize();
  };

  const handleMaximize = () => {
    window.refrainElectron?.toggleMaximize();
  };

  const handleClose = () => {
    useWindowAnimationStore.getState().triggerClose();
  };

  const baseButtonClass =
    "flex items-center justify-center rounded-full border-0 p-0 cursor-pointer select-none pointer-events-auto transition-[background-color,color,opacity] duration-150 active:scale-95 w-[28px] h-[28px] bg-black/[0.06] dark:bg-white/[0.08] text-text-primary dark:text-white";
  const buttonClass = cn(
    baseButtonClass,
    "hover:bg-black/[0.12] dark:hover:bg-white/[0.14]",
  );
  const closeButtonClass = cn(
    baseButtonClass,
    "hover:bg-[#e01b24] dark:hover:bg-[#e01b24] hover:text-white active:bg-[#c01c28] dark:active:bg-[#c01c28]",
  );

  const buttons = (
    <div className="flex items-center gap-[6px]" data-window-controls>
      <button
        type="button"
        onClick={isMinimizeDisabled ? undefined : handleMinimize}
        disabled={isMinimizeDisabled}
        aria-disabled={isMinimizeDisabled}
        data-no-tooltip="true"
        className={cn(
          buttonClass,
          isMinimizeDisabled &&
            "!opacity-25 cursor-not-allowed pointer-events-none",
        )}
        aria-label="Minimize"
      >
        <MinimizeIcon />
      </button>

      <button
        type="button"
        onClick={handleMaximize}
        data-no-tooltip="true"
        className={buttonClass}
        aria-label={
          isWindowFullScreen
            ? t("common.exitFullscreen")
            : isWindowMaximized
              ? t("common.restore")
              : t("common.maximize")
        }
      >
        <MaximizeIcon isMaximized={isWindowMaximized || isWindowFullScreen} />
      </button>

      <button
        type="button"
        onClick={handleClose}
        data-no-tooltip="true"
        className={closeButtonClass}
        aria-label="Close"
      >
        <CloseIcon />
      </button>
    </div>
  );

  if (bare) {
    return buttons;
  }

  const capsule = (
    <div
      data-no-window-drag
      data-window-controls
      data-no-tooltip="true"
      className="flex items-center select-none pointer-events-auto"
    >
      {buttons}
    </div>
  );

  if (embedded) {
    return capsule;
  }

  return (
    <div
      style={style}
      className={cn(
        "absolute top-[6px] right-[6px] z-[62] flex items-center justify-end pointer-events-none select-none",
        className,
      )}
    >
      {capsule}
    </div>
  );
}
