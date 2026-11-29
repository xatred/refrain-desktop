import type { ReactNode } from "react";
import { HERO_SUBTITLE_CLASS, HERO_TITLE_CLASS } from "./EntityHero";

export interface EntityHeroSkeletonProps {
  cover?: ReactNode;
  title?: string;
  subtitle?: string;
  showHeaderAction?: boolean;
}

export function EntityHeroSkeleton({
  cover,
  title,
  subtitle,
  showHeaderAction = true,
}: EntityHeroSkeletonProps = {}) {
  return (
    <div className="flex w-full min-w-0 items-stretch gap-[22px]">
      <div className="relative h-[140px] w-[140px] shrink-0 overflow-hidden rounded-xl bg-border-alpha-14">
        {cover ?? <div className="skeleton-shimmer h-full w-full" />}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="-mt-[7px] flex min-w-0 items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            {title ? (
              <h1 className={HERO_TITLE_CLASS}>{title}</h1>
            ) : (
              <div className="skeleton-shimmer h-[26px] w-[42%] rounded-control my-[2px]" />
            )}
          </div>
          {showHeaderAction && (
            <div className="skeleton-shimmer h-[30px] w-[104px] shrink-0 rounded-[9px]" />
          )}
        </div>
        {title && subtitle ? (
          <p className={`${HERO_SUBTITLE_CLASS} mt-[4px]`}>{subtitle}</p>
        ) : (
          <div className="skeleton-shimmer mt-[6px] h-[16px] w-[22%] rounded-[6px]" />
        )}
        <div className="skeleton-shimmer mt-[11px] h-[14px] w-[180px] rounded-[5px]" />

        <div className="mt-auto pt-[16px] flex flex-wrap items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[8px]">
            <div className="skeleton-shimmer h-[36px] w-[124px] rounded-[8px]" />
            <div className="skeleton-shimmer h-[36px] w-[52px] rounded-[8px]" />
          </div>
          <div className="flex items-center gap-[8px]">
            <div className="skeleton-shimmer h-[36px] w-[205px] rounded-[8px]" />
            <div className="skeleton-shimmer h-[36px] w-[52px] rounded-[8px]" />
            <div className="skeleton-shimmer h-[36px] w-[52px] rounded-[8px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default EntityHeroSkeleton;
