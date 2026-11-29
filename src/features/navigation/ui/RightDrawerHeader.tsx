import type { ReactNode } from "react";
import {
  AdwShuffleIcon,
  AdwRepeatIcon,
  AdwRepeatOneIcon,
  AdwChevronLeftIcon,
  AdwTrashIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { useTranslation } from "@/languages";
import { Tooltip } from "@/shared/ui";
import { cn } from "@/shared/lib";
import type { RepeatMode } from "@/features/player";

export interface RightDrawerHeaderProps {
  trackCount: number;
  shuffle: boolean;
  repeat: RepeatMode;
  canClear: boolean;
  onShuffleToggle: () => void;
  onRepeatCycle: () => void;
  onClear: () => void;
  onClose?: () => void;
}

interface QueueActionProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function QueueAction({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: QueueActionProps) {
  return (
    <Tooltip content={label} side="bottom" sideOffset={8} disabled={disabled}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-pressed={active}
        className={cn(
          "inline-flex h-[28px] w-[30px] items-center justify-center rounded-[6px] border-0 cursor-pointer transition-[background-color,color,transform] duration-150 active:scale-[0.94] disabled:cursor-default disabled:opacity-35 disabled:active:scale-100",
          active
            ? "bg-black/10 dark:bg-white/[0.16] text-text-primary dark:text-white font-medium shadow-xs"
            : "bg-transparent text-text-secondary hover:bg-black/5 dark:hover:bg-white/[0.08] hover:text-text-primary disabled:hover:bg-transparent",
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}

export function RightDrawerHeader({
  trackCount,
  shuffle,
  repeat,
  canClear,
  onShuffleToggle,
  onRepeatCycle,
  onClear,
  onClose,
}: RightDrawerHeaderProps) {
  const { t } = useTranslation();
  const RepeatIcon = repeat === "one" ? AdwRepeatOneIcon : AdwRepeatIcon;

  return (
    <div className="relative shrink-0 z-20 flex items-center gap-[10px] px-[12px] pt-[12px] pb-[8px] select-none">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.back") || "Back"}
          data-no-tooltip="true"
          className="group inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] border-0 bg-black/5 dark:bg-white/[0.08] text-text-primary cursor-pointer transition-[background-color,transform] duration-150 hover:bg-black/10 dark:hover:bg-white/[0.12] active:scale-[0.94]"
        >
          <AdwChevronLeftIcon className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
        </button>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="m-0 truncate text-[15px] font-[600] leading-tight tracking-tight text-text-primary">
          {t("player.queue")}
        </h2>
        <span className="truncate text-caption leading-tight text-text-tertiary">
          {t("common.tracks", { count: trackCount })}
        </span>
      </div>

      <div className="flex h-[34px] shrink-0 items-center gap-[2px] rounded-[9px] bg-black/5 dark:bg-white/[0.08] p-[3px] border border-border-primary/40 dark:border-white/[0.06]">
        <QueueAction
          label={shuffle ? t("player.shuffle_on") : t("player.shuffle_off")}
          active={shuffle}
          onClick={onShuffleToggle}
        >
          <AdwShuffleIcon className="h-[15px] w-[15px]" />
        </QueueAction>
        <QueueAction
          label={t(`player.repeat_${repeat}`)}
          active={repeat !== "off"}
          onClick={onRepeatCycle}
        >
          <RepeatIcon className="h-[15px] w-[15px]" />
        </QueueAction>
        <QueueAction
          label={t("player.clear_queue")}
          disabled={!canClear}
          onClick={onClear}
        >
          <AdwTrashIcon size={15} />
        </QueueAction>
      </div>
    </div>
  );
}

export default RightDrawerHeader;
