import { cn } from "@/shared/lib";

export interface PresetPillOption<T> {
  value: T;
  label: string;
  title?: string;
}

export interface PresetPillsProps<T> {
  options: readonly PresetPillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  isActive?: (option: T, value: T) => boolean;
  size?: "sm" | "md";
  fill?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

// matches GNOME AdwViewSwitcher: flat track with crisp background/opacity transitions
const TRACK_CLASSES = {
  sm: "rounded-[9px] p-[2px]",
  md: "rounded-[10px] p-[3px]",
};

const SIZE_CLASSES = {
  sm: "h-[26px] rounded-[7px] text-[11px]",
  md: "h-[28px] rounded-[8px] px-[12px] text-caption",
};

export function PresetPills<T>({
  options,
  value,
  onChange,
  isActive = (option, current) => option === current,
  size = "sm",
  fill = true,
  disabled = false,
  ariaLabel,
  className,
}: PresetPillsProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        "gap-[2px] bg-black/[0.05] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] transition-opacity",
        TRACK_CLASSES[size],
        fill ? "grid" : "grid w-fit",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
      style={{
        gridTemplateColumns: `repeat(${options.length}, ${fill ? "minmax(0, 1fr)" : "auto"})`,
      }}
    >
      {options.map((option) => {
        const active = isActive(option.value, value);
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={option.title}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex cursor-pointer items-center justify-center whitespace-nowrap border transition-all duration-150 select-none",
              SIZE_CLASSES[size],
              active
                ? "border-black/[0.06] bg-white font-[600] text-text-primary shadow-xs dark:border-white/[0.12] dark:bg-white/[0.16]"
                : "border-transparent bg-transparent font-[500] text-text-secondary hover:bg-black/[0.04] hover:text-text-primary dark:hover:bg-white/[0.05]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
