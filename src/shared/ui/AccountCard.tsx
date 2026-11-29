import { useEffect, type ReactNode } from "react";
import { AppImage, preloadCoverArt } from "@/features/covers";
import { toAccountAvatarUrl } from "@/shared/api/api";
import { cn } from "@/shared/lib";

export interface AccountCardProps {
  avatarUrl?: string | null;
  media?: ReactNode;
  placeholderIcon: ReactNode;
  statusBadge?: ReactNode;
  title: string;
  titleAccessory?: ReactNode;
  subtitle?: string;
  loading?: boolean;
  action?: ReactNode;
  className?: string;
}

export const accountCardActionClassName =
  "px-3.5 py-1.5 rounded-[9px] text-[12px] font-medium text-text-secondary hover:text-text-primary bg-black/5 dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/[0.1] transition-colors border-0 cursor-pointer disabled:opacity-50";

export default function AccountCard({
  avatarUrl,
  media,
  placeholderIcon,
  statusBadge,
  title,
  titleAccessory,
  subtitle,
  loading = false,
  action,
  className,
}: AccountCardProps) {
  const resolvedAvatarUrl = avatarUrl ? toAccountAvatarUrl(avatarUrl, 128) : "";

  useEffect(() => {
    if (resolvedAvatarUrl) {
      void preloadCoverArt(resolvedAvatarUrl);
    }
  }, [resolvedAvatarUrl]);

  return (
    <div
      className={cn(
        "flex w-full items-center justify-between p-5 rounded-[14px] bg-bg-surface dark:bg-[#242424] border border-border-primary/50 shadow-sm",
        className,
      )}
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="relative size-12 shrink-0">
          <div className="relative size-full rounded-full overflow-hidden bg-black/5 dark:bg-white/[0.08] border border-border-primary/40 flex items-center justify-center">
            {resolvedAvatarUrl ? (
              <AppImage
                src={resolvedAvatarUrl}
                alt={title}
                fill
                priority
                autoCropLetterbox={false}
                className="size-full object-cover"
              />
            ) : media ? (
              media
            ) : (
              <div
                className={cn(
                  "flex size-full items-center justify-center text-text-primary",
                  loading && "animate-pulse",
                )}
              >
                {!loading && placeholderIcon}
              </div>
            )}
          </div>
          {statusBadge}
        </div>
        <div className="flex flex-col min-w-0">
          {loading ? (
            <>
              <span className="h-[14px] w-[120px] animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
              <span className="h-[12px] w-[180px] animate-pulse rounded-full bg-black/5 dark:bg-white/5 mt-1" />
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="truncate text-[15px] font-semibold text-text-primary">
                  {title}
                </span>
                {titleAccessory}
              </div>
              {subtitle && (
                <span className="truncate text-[12px] text-text-secondary mt-0.5">
                  {subtitle}
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {action && <div className="shrink-0 ml-4">{action}</div>}
    </div>
  );
}
