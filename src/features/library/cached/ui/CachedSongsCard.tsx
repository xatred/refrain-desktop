import { useEffect } from "react";
import { useStableNavigate } from "@/shared/hooks/useStableNavigate";
import { useTranslation } from "@/languages";
import { useCachedTracksStore } from "../store/cachedTracksStore";
import CachedSongsCover from "./CachedSongsCover";

export default function CachedSongsCard({
  viewMode = "grid",
  onClick,
}: {
  viewMode?: "grid" | "list";
  onClick?: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useStableNavigate();
  const count = useCachedTracksStore((state) => state.items.length);
  const loaded = useCachedTracksStore((state) => state.loaded);
  const load = useCachedTracksStore((state) => state.load);

  useEffect(() => {
    void load();
  }, [load]);

  const open = () => {
    if (onClick) {
      onClick();
    } else {
      navigate("/library/cached");
    }
  };
  const label = loaded ? t("common.songs", { count }) : null;

  if (viewMode === "list") {
    return (
      <div
        onClick={open}
        className="flex w-full cursor-pointer select-none items-center gap-3.5 rounded-xl p-2.5 transition-colors hover:bg-black/5 dark:hover:bg-white/[0.05] border border-transparent hover:border-border-primary/50"
      >
        <div className="relative h-[48px] w-[48px] shrink-0 overflow-hidden rounded-lg">
          <CachedSongsCover />
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="m-0 truncate text-[15px] font-semibold text-text-primary">
            {t("library.cached.title")}
          </h3>
          {label === null ? (
            <span className="h-[12px] w-[60px] animate-pulse rounded bg-black/10 dark:bg-white/10" />
          ) : (
            <p className="m-0 truncate text-[12.5px] text-text-secondary">
              {label}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={open}
      className="group/card flex cursor-pointer flex-col select-none transition-transform duration-200 hover:scale-[1.03] origin-center"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white/[0.05] border border-white/[0.04] shadow-sm group-hover/card:shadow-md transition-shadow">
        <CachedSongsCover />
      </div>
      <div className="flex flex-col mt-2">
        <span className="truncate text-[13px] font-bold text-text-primary group-hover/card:text-text-primary">
          {t("library.cached.title")}
        </span>
        {label === null ? (
          <div className="h-[12px] w-[56%] animate-pulse rounded bg-black/10 dark:bg-white/10 mt-0.5" />
        ) : (
          <span className="truncate text-[12px] text-text-secondary mt-0.5">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
