import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  AdwSparklesIcon,
  AdwWifiOffIcon,
} from "@/features/player/ui/AdwaitaPlayerIcons";
import type { Track } from "@/shared/types";
import PopularTracksSection from "./PopularTracksSection";
import HomePageSkeleton from "./HomePageSkeleton";
import { usePopularTracksAllTime } from "../hooks/usePopularTracks";
import { useListeningNow } from "../hooks/useListeningNow";
import ListeningNowSection from "./ListeningNowSection";
import { useRecentlyPlayed } from "../hooks/useRecentlyPlayed";
import { usePopularAlbums } from "../hooks/useExploreCollections";
import { useTranslation } from "@/languages";
import { useOfflineModeStore } from "@/features/connectivity";
import { goOnline } from "@/features/connectivity/engine/offlineController";
import Button from "@/shared/ui/Button";

export default function HomePage() {
  const [attempt, setAttempt] = useState(0);
  return <HomeFeed key={attempt} onRetry={() => setAttempt((n) => n + 1)} />;
}

function HomeFeed({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const offline = useOfflineModeStore((state) => state.offline);
  const offlineSource = useOfflineModeStore((state) => state.source);
  const checking = useOfflineModeStore((state) => state.checking);
  const prevOfflineRef = useRef(offline);

  useEffect(() => {
    if (prevOfflineRef.current && !offline) {
      onRetry();
    }
    prevOfflineRef.current = offline;
  }, [offline, onRetry]);

  const { tracks: listeningNow, isLoading: tracksLoading } = useListeningNow();
  const { data: popularTracksAllTime, isLoading: allTimeLoading } =
    usePopularTracksAllTime(20);
  const { data: recentlyPlayed, isLoading: recentLoading } =
    useRecentlyPlayed(20);
  const { items: popularAlbums, isLoading: albumsLoading } = usePopularAlbums();

  const isDataLoading =
    !offline &&
    (tracksLoading || allTimeLoading || recentLoading || albumsLoading);

  const isReady = offline || !isDataLoading;
  const nothingLoaded =
    popularAlbums.length === 0 &&
    listeningNow.length === 0 &&
    !recentlyPlayed?.length &&
    !popularTracksAllTime?.length;
  const [skeletonExited, setSkeletonExited] = useState(() => !isDataLoading);

  useEffect(() => {
    if (isReady && !skeletonExited) {
      const timer = setTimeout(() => {
        setSkeletonExited(true);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isReady, skeletonExited]);

  const hasListeningSection =
    listeningNow.length > 0 ||
    Boolean(popularTracksAllTime && popularTracksAllTime.length > 0);
  const hasRecentSection = Boolean(recentlyPlayed && recentlyPlayed.length > 0);
  const hasAlbumsSection = popularAlbums.length > 0;
  const recentIsFirst = !hasListeningSection;
  const albumsIsFirst = !hasListeningSection && !hasRecentSection;
  const newReleasesIsFirst =
    !hasListeningSection && !hasRecentSection && !hasAlbumsSection;

  return (
    <div className="relative h-full w-full overflow-y-auto overflow-x-hidden bg-transparent pt-6 pb-(--page-inset-bottom)">
      <div className="relative z-1 grid grid-cols-1 items-start w-full">
        {offline ? (
          <div className="col-start-1 row-start-1 flex min-h-[65vh] w-full flex-col items-center justify-center gap-3 px-6 text-center select-none">
            <div className="flex size-14 items-center justify-center rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary">
              <AdwWifiOffIcon size={26} />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="m-0 text-[18px] font-semibold tracking-tight text-text-primary">
                {t("offline.home_title") || "Вы в офлайн-режиме"}
              </h2>
              <p className="m-0 max-w-[380px] text-[13px] leading-relaxed text-text-secondary">
                {t("offline.home_desc") ||
                  "Треки на главном экране недоступны без сети. Сохранённая музыка доступна в библиотеке."}
              </p>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/library")}
                className="h-[36px] px-4 rounded-[10px] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white text-[13px] font-medium transition-colors cursor-pointer border-0 shadow-xs"
              >
                {t("offline.open_device") || "Открыть медиатеку"}
              </button>
              <button
                type="button"
                disabled={checking}
                onClick={() => void goOnline()}
                className="h-[36px] px-4 rounded-[10px] bg-black/5 dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/[0.14] text-text-primary text-[13px] font-medium transition-colors cursor-pointer border-0 disabled:opacity-50"
              >
                {checking
                  ? t("connectivity.retrying")
                  : t(
                      offlineSource === "manual"
                        ? "offline.go_online"
                        : "offline.reconnect",
                    )}
              </button>
            </div>
          </div>
        ) : (
          isReady &&
          nothingLoaded && (
            <div className="col-start-1 row-start-1 flex min-h-[60vh] w-full flex-col items-center justify-center gap-[6px] px-[24px] text-center">
              <span className="text-title font-[600] text-text-primary">
                {t("home.load_failed")}
              </span>
              <span className="text-body text-text-secondary">
                {t("playlist.load_failed_desc")}
              </span>
              <Button
                variant="secondary"
                onClick={onRetry}
                className="mt-[10px] !h-[36px] !rounded-[10px] !border-0 px-[16px]"
              >
                {t("offline.try_again")}
              </Button>
            </div>
          )
        )}

        {!offline && isReady && !nothingLoaded && (
          <div className="col-start-1 row-start-1 w-full pb-[16px]">
            {hasListeningSection && (
              <ListeningNowSection
                title={t("home.whatEveryonesOn")}
                tracks={(() => {
                  const fallbackTracks = (popularTracksAllTime ?? [])
                    .filter(
                      (
                        item,
                      ): item is {
                        type: "track";
                        item: Track;
                        playCount: number;
                      } => item.type === "track",
                    )
                    .map((entry) => entry.item);
                  if (listeningNow.length >= 10) {
                    return listeningNow.slice(0, 10);
                  }
                  const seenIds = new Set(listeningNow.map((tr) => tr.id));
                  const merged = [...listeningNow];
                  for (const tr of fallbackTracks) {
                    if (merged.length >= 10) break;
                    if (!seenIds.has(tr.id)) {
                      seenIds.add(tr.id);
                      merged.push(tr);
                    }
                  }
                  return merged.slice(0, 10);
                })()}
                headingMarginTop="mt-0"
              />
            )}

            {hasRecentSection && (
              <PopularTracksSection
                title={t("home.jumpBackIn")}
                items={recentlyPlayed!}
                headingMarginTop={recentIsFirst ? "mt-0" : "mt-6"}
              />
            )}

            {hasAlbumsSection && (
              <PopularTracksSection
                title={t("home.popularAlbums")}
                items={popularAlbums}
                headingMarginTop={albumsIsFirst ? "mt-0" : "mt-8"}
              />
            )}

            {popularTracksAllTime && popularTracksAllTime.length > 0 && (
              <PopularTracksSection
                title={t("home.newReleases") || "Новинки"}
                icon={<AdwSparklesIcon size={18} />}
                items={popularTracksAllTime}
                headingMarginTop={newReleasesIsFirst ? "mt-0" : "mt-[22px]"}
              />
            )}
          </div>
        )}

        {!skeletonExited && (
          <div
            className={`col-start-1 row-start-1 w-full z-10 transition-opacity duration-300 ease-out ${
              isReady
                ? "opacity-0 pointer-events-none"
                : "opacity-100 pointer-events-auto"
            }`}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget) setSkeletonExited(true);
            }}
          >
            <HomePageSkeleton />
          </div>
        )}
      </div>
    </div>
  );
}
