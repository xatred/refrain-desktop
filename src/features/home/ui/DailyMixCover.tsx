import { memo } from "react";
import CoverImage from "@/features/covers/ui/CoverImage";
import { AdwPlaylistIcon } from "@/features/player/ui/AdwaitaPlayerIcons";

export interface DailyMixCoverProps {
  coverUrl?: string;
  mixNumber: string | number;
  imageLoaded: boolean;
  onLoad?: () => void;
  sizes?: string;
}

function DailyMixCover({
  coverUrl,
  mixNumber,
  imageLoaded,
  onLoad,
  sizes = "145px",
}: DailyMixCoverProps) {
  return (
    <div className="relative isolate h-full w-full overflow-hidden select-none bg-bg-panel dark:bg-[#242424]">
      <div className="absolute inset-0 flex items-center justify-center text-text-tertiary">
        <AdwPlaylistIcon size={32} />
      </div>

      {coverUrl && (
        <CoverImage
          src={coverUrl}
          alt={`Daily Mix ${mixNumber}`}
          fill
          sizes={sizes}
          className={`relative z-10 object-cover transition-opacity duration-300 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={onLoad}
        />
      )}
    </div>
  );
}

export default memo(DailyMixCover);
