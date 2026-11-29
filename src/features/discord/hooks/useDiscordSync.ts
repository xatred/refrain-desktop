import { useCallback, useEffect, useRef } from "react";
import {
  playerEngine,
  shallowEqual,
  usePlayerSelector,
} from "@/features/player";
import { useCoverSrc } from "@/features/covers";
import {
  primaryArtistId as resolvePrimaryArtistId,
  useArtistAvatar,
} from "@/features/artist";
import { toMaxQualityAvatarUrl } from "@/shared/api";
import { getAuthSession } from "@/shared/api/auth-session";
import type { DiscordRpcStatePayload } from "../contracts";
import { useDiscordSettingsStore } from "../store/discordSettingsStore";
import { isLocalTrackId } from "@/shared/media/local";

export function useDiscordSync() {
  const player = usePlayerSelector(
    (s) => ({
      currentTrack: s.currentTrack,
      status: s.status,
      durationMs: s.durationMs,
    }),
    shallowEqual,
  );
  const currentTrack = player.currentTrack;
  const effectiveCover = useCoverSrc(currentTrack?.coverUrl);
  const primaryArtistId = resolvePrimaryArtistId(
    currentTrack?.artistId,
    currentTrack?.artistList,
  );
  const rawArtistAvatar = useArtistAvatar(primaryArtistId);
  const artistAvatar =
    toMaxQualityAvatarUrl(rawArtistAvatar ?? undefined) || undefined;

  // Sync settings on mount
  useEffect(() => {
    const s = useDiscordSettingsStore.getState();
    window.refrainElectron?.discordUpdateSettings?.({
      enabled: s.enabled,
      statusDisplayType: s.statusDisplayType,
      showArtwork: s.showArtwork,
      showArtistSmallImage: s.showArtistSmallImage,
      showTime: s.showTime,
      showPaused: s.showPaused,
      showButton: s.showButton,
      showDownloadButton: s.showDownloadButton,
    });
  }, []);

  // Clear Discord presence when logging out
  useEffect(() => {
    const handleAuthChange = () => {
      const session = getAuthSession();
      if (!session) {
        window.refrainElectron?.discordUpdateState?.({
          status: "idle",
          track: null,
          positionMs: 0,
          durationMs: 0,
        });
      }
    };
    window.addEventListener("auth:changed", handleAuthChange);
    return () => {
      window.removeEventListener("auth:changed", handleAuthChange);
    };
  }, []);

  // Track position prediction for seek detection
  const lastStateRef = useRef<{
    trackId: string | null;
    status: string;
    positionMs: number;
    timestamp: number;
    artistAvatar: string | undefined;
    coverUrl: string | undefined;
  }>({
    trackId: null,
    status: "idle",
    positionMs: 0,
    timestamp: Date.now(),
    artistAvatar: undefined,
    coverUrl: undefined,
  });

  const syncIfChanged = useCallback(
    (positionMs: number) => {
      if (!window.refrainElectron?.discordUpdateState) return;

      const trackId = currentTrack?.id ?? null;
      const coverUrl = effectiveCover || currentTrack?.coverUrl;
      const prev = lastStateRef.current;
      const now = Date.now();

      const trackChanged = prev.trackId !== trackId;
      const statusChanged = prev.status !== player.status;
      const avatarChanged = prev.artistAvatar !== artistAvatar;
      const coverChanged = prev.coverUrl !== coverUrl;

      // Detect manual seek (> 2500ms jump beyond normal elapsed time)
      let seeked = false;
      if (!trackChanged && !statusChanged && prev.status === "playing") {
        const elapsedSinceLastUpdate = now - prev.timestamp;
        const expectedPosition = prev.positionMs + elapsedSinceLastUpdate;
        if (Math.abs(positionMs - expectedPosition) > 2500) {
          seeked = true;
        }
      }

      // Only send IPC if there's a meaningful change (prevents rate-limiting Discord RPC)
      if (
        !trackChanged &&
        !statusChanged &&
        !avatarChanged &&
        !coverChanged &&
        !seeked
      ) {
        return;
      }

      lastStateRef.current = {
        trackId,
        status: player.status,
        positionMs,
        timestamp: now,
        artistAvatar,
        coverUrl,
      };

      const artistName =
        (currentTrack?.artists && typeof currentTrack.artists === "string"
          ? currentTrack.artists
          : "") ||
        ((currentTrack as any)?.artist &&
        typeof (currentTrack as any).artist === "string"
          ? (currentTrack as any).artist
          : "") ||
        (Array.isArray(currentTrack?.artistList) &&
        currentTrack.artistList.length > 0
          ? currentTrack.artistList
              .map((a: any) => (typeof a === "string" ? a : a?.name))
              .filter(Boolean)
              .join(", ")
          : "") ||
        "";

      const payload: DiscordRpcStatePayload = {
        status: player.status,
        track: currentTrack
          ? {
              id: isLocalTrackId(currentTrack.id) ? "" : currentTrack.id,
              title: currentTrack.title,
              artist: artistName,
              artistId: primaryArtistId,
              album:
                typeof currentTrack.album === "string"
                  ? currentTrack.album
                  : currentTrack.album?.title,
              coverUrl,
              durationMs: currentTrack.durationMs || player.durationMs,
            }
          : null,
        positionMs,
        durationMs: player.durationMs || currentTrack?.durationMs || 0,
        artistImageUrl: artistAvatar,
      };

      window.refrainElectron.discordUpdateState(payload);
    },
    [
      player.status,
      player.durationMs,
      currentTrack,
      effectiveCover,
      artistAvatar,
      primaryArtistId,
    ],
  );

  // Push updates to Electron on metadata/status change and detect imperative seeks without re-rendering App
  useEffect(() => {
    syncIfChanged(playerEngine.getSnapshot().positionMs);
    return playerEngine.subscribe(() => {
      syncIfChanged(playerEngine.getSnapshot().positionMs);
    });
  }, [syncIfChanged]);
}
