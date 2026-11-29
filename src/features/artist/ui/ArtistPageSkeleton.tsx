import { memo } from "react";

const TRACK_TITLE_WIDTHS = [
  "w-[38%]",
  "w-[46%]",
  "w-[32%]",
  "w-[42%]",
  "w-[35%]",
];
const TRACK_SUBTITLE_WIDTHS = [
  "w-[20%]",
  "w-[26%]",
  "w-[18%]",
  "w-[24%]",
  "w-[22%]",
];
const CARD_TITLE_WIDTHS = [
  "w-[78%]",
  "w-[88%]",
  "w-[68%]",
  "w-[82%]",
  "w-[72%]",
  "w-[85%]",
];

function CardRowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-[16px] overflow-hidden pb-[10px]">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="w-[180px] shrink-0">
          <div className="relative aspect-square w-full overflow-hidden rounded-control bg-border-alpha-14">
            <div className="skeleton-shimmer h-full w-full" />
          </div>
          <div className="mt-[8px] flex flex-col gap-1.5">
            <div
              className={`skeleton-shimmer h-[14px] ${CARD_TITLE_WIDTHS[i % CARD_TITLE_WIDTHS.length]} rounded-[4px]`}
            />
            <div className="skeleton-shimmer h-[12px] w-[46px] rounded-[4px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ArtistHeroSkeleton() {
  return (
    <div className="relative flex w-full flex-col bg-bg-surface dark:bg-[#242424] border-b border-black/[0.08] dark:border-white/[0.06] px-8 pt-8 pb-7">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 w-full">
        <div className="skeleton-shimmer h-[120px] w-[120px] sm:h-[136px] sm:w-[136px] shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <div className="skeleton-shimmer h-[36px] w-[240px] rounded-[8px]" />
          <div className="skeleton-shimmer mt-2 h-[16px] w-[140px] rounded-[6px]" />
          <div className="mt-4 flex items-center gap-2.5">
            <div className="skeleton-shimmer h-[36px] w-[100px] rounded-[10px]" />
            <div className="skeleton-shimmer h-[36px] w-[36px] rounded-[10px]" />
            <div className="skeleton-shimmer h-[36px] w-[36px] rounded-[10px]" />
            <div className="skeleton-shimmer h-[36px] w-[36px] rounded-[10px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface ArtistPageSkeletonProps {
  className?: string;
}

function ArtistPageSkeleton({ className = "" }: ArtistPageSkeletonProps) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-transparent select-none ${className}`}
    >
      <ArtistHeroSkeleton />

      <div className="relative z-10 w-full px-8 py-6">
        <div className="flex flex-col gap-[36px]">
          <section>
            <div className="skeleton-shimmer h-[22px] w-[160px] rounded-[5px] mb-[16px]" />
            <div className="bg-bg-surface dark:bg-[#242424] rounded-[14px] border border-border-primary/60 dark:border-white/[0.06] overflow-hidden p-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[52px] px-[12px] flex items-center gap-[14px]"
                >
                  <div className="skeleton-shimmer h-[14px] w-[16px] rounded-[3px]" />
                  <div className="skeleton-shimmer h-[40px] w-[40px] rounded-[8px] shrink-0" />
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div
                      className={`skeleton-shimmer h-[14px] ${TRACK_TITLE_WIDTHS[i]} rounded-[4px]`}
                    />
                    <div
                      className={`skeleton-shimmer h-[12px] ${TRACK_SUBTITLE_WIDTHS[i]} rounded-[4px]`}
                    />
                  </div>
                  <div className="skeleton-shimmer h-[12px] w-[36px] rounded-[4px]" />
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="skeleton-shimmer h-[22px] w-[130px] rounded-[5px] mb-[16px]" />
            <CardRowSkeleton count={6} />
          </section>

          <section>
            <div className="skeleton-shimmer h-[22px] w-[150px] rounded-[5px] mb-[16px]" />
            <CardRowSkeleton count={6} />
          </section>
        </div>
      </div>
    </div>
  );
}

export default memo(ArtistPageSkeleton);
