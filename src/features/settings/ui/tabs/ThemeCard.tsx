import { cn } from "@/shared/lib";

function LightWindowMockup() {
  return (
    <div className="relative w-full h-full bg-[#fafafa] flex flex-col select-none overflow-hidden">
      {/* Header bar */}
      <div className="h-[18px] bg-[#ebebeb] border-b border-black/10 px-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <span className="size-[5px] rounded-full bg-black/25" />
          <span className="size-[5px] rounded-full bg-black/25" />
          <span className="size-[5px] rounded-full bg-black/25" />
        </div>
        <div className="h-[7px] w-[28px] rounded-full bg-black/15" />
        <div className="size-[6px] rounded-full bg-black/20" />
      </div>

      {/* App body */}
      <div className="flex-1 flex p-1.5 gap-1.5 bg-[#ffffff] min-h-0">
        {/* Sidebar */}
        <div className="w-[28px] h-full rounded-[4px] bg-[#f2f2f2] p-1 flex flex-col gap-1 shrink-0">
          <div className="h-[4px] w-full rounded-full bg-black/40" />
          <div className="h-[4px] w-[65%] rounded-full bg-black/15" />
          <div className="h-[4px] w-[80%] rounded-full bg-black/10" />
        </div>
        {/* Content */}
        <div className="flex-1 h-full rounded-[4px] bg-[#fafafa] border border-black/5 p-1 flex flex-col gap-1 min-w-0">
          <div className="h-[12px] w-full rounded-[3px] bg-white border border-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]" />
          <div className="h-[12px] w-full rounded-[3px] bg-white border border-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]" />
        </div>
      </div>
    </div>
  );
}

function DarkWindowMockup() {
  return (
    <div className="relative w-full h-full bg-[#1e1e1e] flex flex-col select-none overflow-hidden">
      {/* Header bar */}
      <div className="h-[18px] bg-[#2d2d2d] border-b border-white/10 px-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <span className="size-[5px] rounded-full bg-white/30" />
          <span className="size-[5px] rounded-full bg-white/30" />
          <span className="size-[5px] rounded-full bg-white/30" />
        </div>
        <div className="h-[7px] w-[28px] rounded-full bg-white/15" />
        <div className="size-[6px] rounded-full bg-white/20" />
      </div>

      {/* App body */}
      <div className="flex-1 flex p-1.5 gap-1.5 bg-[#181818] min-h-0">
        {/* Sidebar */}
        <div className="w-[28px] h-full rounded-[4px] bg-[#262626] p-1 flex flex-col gap-1 shrink-0">
          <div className="h-[4px] w-full rounded-full bg-white/50" />
          <div className="h-[4px] w-[65%] rounded-full bg-white/20" />
          <div className="h-[4px] w-[80%] rounded-full bg-white/10" />
        </div>
        {/* Content */}
        <div className="flex-1 h-full rounded-[4px] bg-[#222222] border border-white/5 p-1 flex flex-col gap-1 min-w-0">
          <div className="h-[12px] w-full rounded-[3px] bg-[#2d2d2d] border border-white/5 shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />
          <div className="h-[12px] w-full rounded-[3px] bg-[#2d2d2d] border border-white/5 shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />
        </div>
      </div>
    </div>
  );
}

export function ThemeCard({
  mode,
  label,
  active,
  disabled = false,
  disabledReason,
  onSelect,
}: {
  mode: "light" | "dark" | "system";
  label: string;
  active: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onSelect: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : onSelect}
      aria-pressed={active}
      aria-disabled={disabled}
      title={disabled ? disabledReason : undefined}
      className={cn(
        "group flex w-full flex-col gap-2.5 rounded-[14px] p-2 text-left transition-all border",
        active
          ? "border-transparent ring-2 ring-adw-accent bg-adw-accent/[0.06] dark:bg-adw-accent/[0.10] shadow-sm"
          : "border-border-primary/50 dark:border-white/[0.08] bg-black/[0.015] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:border-border-primary dark:hover:border-white/20",
        disabled
          ? "cursor-not-allowed opacity-40 select-none"
          : "cursor-pointer active:scale-[0.98]",
      )}
    >
      {/* Miniature Adwaita Window Mockup */}
      <span className="relative block h-[74px] w-full overflow-hidden rounded-[9px] border border-border-primary/40 dark:border-white/10 shadow-xs">
        {mode === "system" ? (
          <>
            <LightWindowMockup />
            <span
              className="absolute inset-0"
              style={{
                clipPath: "polygon(55% 0, 100% 0, 100% 100%, 45% 100%)",
              }}
            >
              <DarkWindowMockup />
            </span>
          </>
        ) : mode === "light" ? (
          <LightWindowMockup />
        ) : (
          <DarkWindowMockup />
        )}
      </span>

      {/* Label & Radio Indicator */}
      <span className="flex items-center gap-2 px-1 py-0.5">
        <span
          aria-hidden
          className={cn(
            "flex size-[16px] shrink-0 items-center justify-center rounded-full border transition-all",
            active
              ? "border-adw-accent bg-adw-accent"
              : "border-border-primary/60 dark:border-white/30 bg-transparent group-hover:border-border-primary dark:group-hover:border-white/50",
          )}
        >
          {active ? (
            <span className="size-[6px] rounded-full bg-white shadow-xs" />
          ) : null}
        </span>
        <span
          className={cn(
            "text-[13px] leading-none transition-colors",
            active
              ? "text-text-primary font-semibold"
              : "text-text-secondary font-medium",
          )}
        >
          {label}
        </span>
      </span>
    </button>
  );
}
