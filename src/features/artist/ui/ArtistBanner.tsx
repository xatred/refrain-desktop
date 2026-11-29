import type { ReactNode } from "react";
import CoverImage from "@/features/covers/ui/CoverImage";

export interface ArtistBannerProps {
  imageUrl?: string;
  alt: string;
  title: ReactNode;
  headerAction?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

/** Libadwaita Artist Header: clean avatar, typography and action buttons on solid GNOME background */
export default function ArtistBanner({
  imageUrl,
  alt,
  title,
  headerAction,
  subtitle,
  actions,
}: ArtistBannerProps) {
  return (
    <section
      data-no-window-drag
      className="relative flex w-full min-w-0 flex-col bg-bg-surface dark:bg-[#242424] border-b border-black/[0.08] dark:border-white/[0.06] px-8 pt-8 pb-7 select-none transition-colors"
    >
      <div className="flex w-full flex-col sm:flex-row items-start sm:items-center gap-6">
        {/* Large Circular Avatar (GNOME style) */}
        <div className="relative h-[120px] w-[120px] sm:h-[136px] sm:w-[136px] shrink-0 overflow-hidden rounded-full border-2 border-black/[0.08] dark:border-white/10 shadow-md dark:shadow-2xl bg-black/5 dark:bg-[#2e2e2e]">
          {imageUrl ? (
            <CoverImage
              src={imageUrl}
              alt={alt}
              fill
              sizes="136px"
              className="object-cover object-center pointer-events-none select-none"
              draggable={false}
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[36px] font-bold text-text-tertiary">
              {alt ? alt.charAt(0).toUpperCase() : "♪"}
            </div>
          )}
        </div>

        {/* Artist Details & Actions */}
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="min-w-0 flex-1">{title}</div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
          {subtitle && (
            <div className="mt-1 min-w-0 text-text-secondary">{subtitle}</div>
          )}
          {actions && (
            <div className="mt-4 flex items-center gap-2.5 flex-wrap">
              {actions}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
