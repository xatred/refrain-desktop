import type { ReactNode } from "react";
import {
  AdwPlayIcon,
  AdwShuffleIcon,
  AdwTrashIcon,
  AdwAddIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import { useTranslation } from "@/languages";
import {
  EntityHero,
  HERO_BUTTON_CLASS,
  HeroMeta,
  HERO_GLASS_BUTTON_CLASS,
  HeroSubtitle,
  HERO_TITLE_CLASS,
} from "@/shared/ui";
import Button from "@/shared/ui/Button";
import type { Track } from "@/shared/types";
import { formatTotalDuration } from "../lib/formatLocalDurations";
import LocalFilesCover from "./LocalFilesCover";

interface LocalTracksHeroProps {
  tracks: Track[];
  importing: boolean;
  search: ReactNode;
  sort: ReactNode;
  onPlayAll: () => void;
  onShuffle: () => void;
  onAddFiles: () => void;
  onRemoveAll: () => void;
}

export default function LocalTracksHero({
  tracks,
  importing,
  search,
  sort,
  onPlayAll,
  onShuffle,
  onAddFiles,
  onRemoveAll,
}: LocalTracksHeroProps) {
  const { t } = useTranslation();
  const empty = tracks.length === 0;
  const totalMs = tracks.reduce(
    (sum, track) => sum + (track.durationMs || 0),
    0,
  );

  return (
    <EntityHero
      coverClassName="bg-transparent border-0"
      cover={<LocalFilesCover className="absolute inset-0" />}
      title={<h1 className={HERO_TITLE_CLASS}>{t("library.local.title")}</h1>}
      subtitle={<HeroSubtitle text={t("library.local.subtitle")} />}
      meta={
        <HeroMeta
          items={[
            t("common.songs", { count: tracks.length }),
            !empty && formatTotalDuration(totalMs, t),
          ]}
        />
      }
      actions={
        <>
          <Button
            variant="primary"
            onClick={onPlayAll}
            disabled={empty}
            className={`${HERO_BUTTON_CLASS} !bg-adw-accent hover:!bg-adw-accent-hover active:!bg-adw-accent-active !text-white !border-0 px-[22px]`}
          >
            <AdwPlayIcon size={16} />
            <span>{t("common.play_all")}</span>
          </Button>
          <Button
            variant="secondary"
            onClick={onShuffle}
            disabled={empty}
            className={`${HERO_BUTTON_CLASS} ${HERO_GLASS_BUTTON_CLASS} !w-[52px] !p-0 text-text-primary`}
            title={t("common.shuffle")}
          >
            <AdwShuffleIcon size={18} />
          </Button>
        </>
      }
      trailingActions={
        <>
          {search}
          {sort}
          {!empty && (
            <Button
              variant="secondary"
              onClick={onRemoveAll}
              disabled={importing}
              className={`${HERO_BUTTON_CLASS} ${HERO_GLASS_BUTTON_CLASS} !w-[52px] !p-0 text-text-primary`}
              title={t("library.local.remove_all")}
              aria-label={t("library.local.remove_all")}
            >
              <AdwTrashIcon size={17} />
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={onAddFiles}
            disabled={importing}
            className={`${HERO_BUTTON_CLASS} ${HERO_GLASS_BUTTON_CLASS} px-[22px]`}
          >
            <AdwAddIcon
              size={16}
              className={importing ? "animate-pulse" : undefined}
            />
            <span className="truncate">
              {importing
                ? t("library.local.importing")
                : t("library.local.add_files")}
            </span>
          </Button>
        </>
      }
    />
  );
}
