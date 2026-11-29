import { AdwAddIcon, AdwMinusIcon } from "@/shared/ui/gnomeIcons";
import { cn } from "@/shared/lib";

export interface StepperRowProps {
  valueText: string;
  decreaseLabel: string;
  increaseLabel: string;
  canDecrease: boolean;
  canIncrease: boolean;
  isModified?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  onReset?: () => void;
}

const stepButton =
  "flex h-[24px] w-[26px] items-center justify-center border-0 text-text-secondary transition-colors bg-transparent hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-text-primary disabled:cursor-default disabled:opacity-35";

export function StepperRow({
  valueText,
  decreaseLabel,
  increaseLabel,
  canDecrease,
  canIncrease,
  isModified = false,
  onDecrease,
  onIncrease,
  onReset,
}: StepperRowProps) {
  return (
    <div className="inline-flex items-center overflow-hidden rounded-[7px] border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-white/[0.07] divide-x divide-black/[0.07] dark:divide-white/[0.09] shadow-2xs">
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={!canDecrease}
        onClick={onDecrease}
        className={stepButton}
      >
        <AdwMinusIcon size={12} />
      </button>
      <button
        type="button"
        onClick={onReset}
        disabled={!onReset}
        className={cn(
          "flex h-[24px] min-w-[54px] items-center justify-center border-0 px-[7px] text-[11px] font-[600] tabular-nums transition-colors bg-transparent",
          isModified ? "text-adw-accent" : "text-text-primary",
          onReset
            ? "cursor-pointer hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
            : "cursor-default",
        )}
      >
        {valueText}
      </button>
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={!canIncrease}
        onClick={onIncrease}
        className={stepButton}
      >
        <AdwAddIcon size={12} />
      </button>
    </div>
  );
}
