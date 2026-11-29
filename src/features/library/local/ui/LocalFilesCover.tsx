import { AdwFolderMusicIcon } from "@/features/player/ui/AdwaitaPlayerIcons";
import { cn } from "@/shared/lib";

interface LocalFilesCoverProps {
  className?: string;
}

export default function LocalFilesCover({ className }: LocalFilesCoverProps) {
  return (
    <div
      className={cn(
        "h-full w-full select-none rounded-[14px] bg-fill-subtle border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-text-primary shadow-xs",
        className,
      )}
    >
      <AdwFolderMusicIcon className="w-1/2 h-1/2 max-w-[56px] max-h-[56px] text-text-primary drop-shadow-sm" />
    </div>
  );
}
