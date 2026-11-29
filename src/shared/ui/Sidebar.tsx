import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

/**
 * Shared Adwaita navigation sidebar shell used by Library and Settings so both
 * views align down to the pixel.
 */
export function NavigationSidebar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "flex h-full w-[250px] shrink-0 flex-col border-r border-black/[0.08] dark:border-white/[0.08] bg-[#ebebeb] dark:bg-[#242424] p-3 rounded-none overflow-y-auto",
        className,
      )}
    >
      {children}
    </aside>
  );
}

export function SidebarHeader({
  title,
  className,
}: {
  title: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-3 pt-2.5 pb-2.5", className)}>
      <h1 className="text-[20px] font-bold text-text-primary tracking-tight m-0 leading-tight">
        {title}
      </h1>
    </div>
  );
}

export function SidebarDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "my-2.5 mx-2 border-t border-black/[0.06] dark:border-white/[0.06]",
        className,
      )}
    />
  );
}

export function SidebarSectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-text-secondary/85 dark:text-text-tertiary",
        className,
      )}
    >
      {children}
    </span>
  );
}

export interface SidebarNavItemProps {
  icon: ReactNode;
  label: ReactNode;
  active: boolean;
  onClick: () => void;
  trailing?: ReactNode;
}

export function SidebarNavItem({
  icon,
  label,
  active,
  onClick,
  trailing,
}: SidebarNavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-2 px-3 py-2 rounded-[10px] text-[13px] transition-all border-0 cursor-pointer text-left",
        active
          ? "bg-white dark:bg-white/[0.12] text-text-primary shadow-xs font-semibold"
          : "bg-transparent text-text-secondary hover:bg-black/[0.06] dark:hover:bg-white/[0.05] hover:text-text-primary font-medium",
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            "flex size-[18px] items-center justify-center shrink-0 transition-colors",
            active
              ? "text-text-primary dark:text-white"
              : "text-neutral-400 dark:text-neutral-500",
          )}
        >
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </div>
      {trailing !== undefined && trailing !== null && (
        <span className="shrink-0">{trailing}</span>
      )}
    </button>
  );
}
