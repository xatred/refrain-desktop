import { memo, type ReactNode } from "react";
import { playerEngine, SongCardWithMenu } from "@/features/player";
import { ListPanel } from "@/shared/ui";
import type { Track } from "@/shared/types";

function formatDuration(ms: number): string | undefined {
  if (!Number.isFinite(ms) || ms <= 0) return undefined;
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

export interface ListeningNowSectionProps {
  title: string;
  icon?: ReactNode;
  tracks: Track[];
  headingMarginTop?: string;
}

function ListeningNowSection({
  title,
  icon,
  tracks,
  headingMarginTop = "mt-8",
}: ListeningNowSectionProps) {
  if (!tracks || tracks.length === 0) return null;

  const visibleTracks = tracks.slice(0, 10);

  return (
    <section className="flex flex-col">
      <div
        className={`px-6 ${headingMarginTop} mb-2.5 flex items-center gap-2.5`}
      >
        {icon && (
          <span className="text-text-secondary flex items-center shrink-0">
            {icon}
          </span>
        )}
        <h2 className="text-[22px] font-bold text-text-primary tracking-tight leading-tight m-0">
          {title}
        </h2>
      </div>

      <ListPanel className="!mx-6 !mt-0 !mb-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[4px]">
          {visibleTracks.map((track) => (
            <SongCardWithMenu
              key={track.id}
              id={track.id}
              title={track.title}
              artists={track.artists}
              artistId={track.artistId}
              artistList={track.artistList}
              coverUrl={track.coverUrl}
              duration={formatDuration(track.durationMs)}
              durationMs={track.durationMs}
              explicit={track.explicit}
              searchType="track"
              onPlay={() =>
                void playerEngine.playTrack(
                  track,
                  visibleTracks,
                  title,
                  track.coverUrl,
                )
              }
            />
          ))}
        </div>
      </ListPanel>
    </section>
  );
}

export default memo(ListeningNowSection);
