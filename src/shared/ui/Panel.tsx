import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib";

/** Top-level Adwaita container: dialogs, popovers, floating sheets. */
export const PANEL_GLASS_CLASS =
  "rounded-[14px] bg-bg-surface dark:bg-[#242424] border border-black/[0.08] dark:border-white/[0.08]";

/** Quiet inset block inside a surface: bio text, grouped rows, empty states. */
export const PANEL_FILL_CLASS = "rounded-item bg-fill";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "fill";
}

/**
 * The surfaces everything sits on: panel for containers, fill for blocks inside them.
 */
export default function Panel({
  variant = "fill",
  className,
  ...rest
}: PanelProps) {
  return (
    <div
      className={cn(
        variant === "glass" ? PANEL_GLASS_CLASS : PANEL_FILL_CLASS,
        className,
      )}
      {...rest}
    />
  );
}

/**
 * Track list panel under an entity hero (playlist, album, saved, local,
 * cached). Styled as a GNOME Libadwaita `.boxed-list` card that sizes cleanly
 * to its track rows.
 */
export function ListPanel({
  className,
  style,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mx-[16px] mt-[20px] mb-6 shrink-0 overflow-hidden rounded-[14px] bg-bg-surface dark:bg-[#242424] border border-border-primary/60 dark:border-white/[0.07] p-[6px] shadow-xs",
        className,
      )}
      style={style}
      {...rest}
    />
  );
}
