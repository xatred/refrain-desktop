import { memo, useState } from "react";
import { AdwPlayIcon } from "@/features/player/ui/AdwaitaPlayerIcons";
import DropdownMenu from "@/shared/ui/DropdownMenu";
import { useTranslation } from "@/languages";
import type { DailyMix } from "../hooks/useDailyMixes";
import { useDailyMixActions } from "../hooks/useDailyMixActions";
import DailyMixCover from "./DailyMixCover";

export interface DailyMixCardProps {
  mix: DailyMix;
  index?: number;
}

function DailyMixCard({ mix, index }: DailyMixCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const { t } = useTranslation();
  const {
    menuItems,
    menuOpen,
    setMenuOpen,
    menuPosition,
    setMenuPosition,
    handleContextMenu,
    handleClick,
    handlePlay,
  } = useDailyMixActions(mix);

  const subtitleText =
    (mix.clusterArtists && mix.clusterArtists.length > 0
      ? mix.clusterArtists.join(", ")
      : mix.description) || "";

  const mixNumber = mix.title.match(/\d+/)?.[0] ?? String((index ?? 0) + 1);

  return (
    <div
      className="group/card flex-shrink-0 w-[145px] cursor-pointer select-none transition-transform duration-200 hover:scale-[1.03] origin-center"
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-bg-panel dark:bg-[#242424] border border-black/[0.06] dark:border-white/[0.06] shadow-sm group-hover/card:shadow-md transition-shadow duration-200">
        <DailyMixCover
          coverUrl={mix.coverUrl}
          mixNumber={mixNumber}
          imageLoaded={imageLoaded}
          onLoad={() => setImageLoaded(true)}
          sizes="145px"
        />

        {mix.tracks.length > 0 && (
          <button
            type="button"
            aria-label={t("artist.play") || "Play"}
            onClick={(e) => {
              e.stopPropagation();
              handlePlay();
            }}
            onDoubleClick={(e) => e.stopPropagation()}
            className="absolute bottom-2 right-2 z-30 size-[28px] rounded-full bg-black/65 backdrop-blur-md text-white border border-white/15 flex items-center justify-center shadow-md cursor-pointer opacity-0 translate-y-1 group-hover/card:opacity-100 group-hover/card:translate-y-0 transition-all duration-200 hover:bg-adw-accent hover:border-adw-accent active:scale-95"
          >
            <AdwPlayIcon size={12} className="translate-x-[0.5px]" />
          </button>
        )}
      </div>

      <div className="flex flex-col mt-2">
        <span className="truncate text-[13px] font-bold text-text-primary group-hover/card:opacity-90">
          {mix.title}
        </span>
        <span className="truncate text-[12px] text-text-secondary mt-0.5">
          {subtitleText}
        </span>
      </div>

      {menuItems.length > 0 && (
        <DropdownMenu
          trigger={<span />}
          items={menuItems}
          open={menuOpen}
          onOpenChange={(isOpen) => {
            setMenuOpen(isOpen);
            if (!isOpen) setMenuPosition(null);
          }}
          position={menuPosition}
        />
      )}
    </div>
  );
}

export default memo(DailyMixCard);
