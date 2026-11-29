import { useState, useEffect } from "react";
import { useTranslation } from "@/languages";
import {
  DiscordAccountCard,
  useDiscordSettingsStore,
  type DiscordStatusDisplayType,
} from "@/features/discord";
import {
  AdwClockIcon,
  AdwExternalLinkIcon,
  AdwImageIcon,
  AdwMusicNoteIcon,
  AdwPauseIcon,
  AdwUserIcon,
  DiscordBrandIcon,
  MenuSelect,
  ToggleSwitch,
} from "@/shared/ui";
import { SettingRow, SettingSection } from "../controls";

export function DiscordTab({ searchQuery }: { searchQuery?: string }) {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);

  const enabled = useDiscordSettingsStore((s) => s.enabled);
  const setEnabled = useDiscordSettingsStore((s) => s.setEnabled);

  const statusDisplayType = useDiscordSettingsStore((s) => s.statusDisplayType);
  const setStatusDisplayType = useDiscordSettingsStore(
    (s) => s.setStatusDisplayType,
  );

  const showTime = useDiscordSettingsStore((s) => s.showTime);
  const setShowTime = useDiscordSettingsStore((s) => s.setShowTime);

  const showArtwork = useDiscordSettingsStore((s) => s.showArtwork);
  const setShowArtwork = useDiscordSettingsStore((s) => s.setShowArtwork);

  const showArtistSmallImage = useDiscordSettingsStore(
    (s) => s.showArtistSmallImage,
  );
  const setShowArtistSmallImage = useDiscordSettingsStore(
    (s) => s.setShowArtistSmallImage,
  );

  const showPaused = useDiscordSettingsStore((s) => s.showPaused);
  const setShowPaused = useDiscordSettingsStore((s) => s.setShowPaused);

  const showDownloadButton = useDiscordSettingsStore(
    (s) => s.showDownloadButton,
  );
  const setShowDownloadButton = useDiscordSettingsStore(
    (s) => s.setShowDownloadButton,
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex flex-col gap-5 w-full">
      {!searchQuery?.trim() && <DiscordAccountCard />}

      <SettingSection>
        <SettingRow
          icon={<DiscordBrandIcon size={20} />}
          title={t("settings.discord.enable.title") || "Rich Presence"}
          description={
            t("settings.discord.enable.description") ||
            "Broadcast your active music playback to your Discord profile."
          }
          titleKey="settings.discord.enable.title"
          descKey="settings.discord.enable.description"
          searchQuery={searchQuery}
          control={<ToggleSwitch checked={enabled} onChange={setEnabled} />}
        />
      </SettingSection>

      <SettingSection
        label={t("settings.discord.section_display") || "Display"}
      >
        <SettingRow
          icon={<AdwMusicNoteIcon size={20} />}
          title={t("settings.discord.status_display.title") || "Status line"}
          description={
            t("settings.discord.status_display.description") ||
            "Choose what appears in Discord's 'Listening to...' status header."
          }
          explained
          titleKey="settings.discord.status_display.title"
          descKey="settings.discord.status_display.description"
          searchQuery={searchQuery}
          control={
            mounted ? (
              <MenuSelect<DiscordStatusDisplayType>
                aria-label={
                  t("settings.discord.status_display.title") || "Status line"
                }
                className="w-[210px]"
                value={statusDisplayType}
                onChange={setStatusDisplayType}
                disabled={!enabled}
                options={[
                  {
                    value: "artist",
                    label:
                      t("settings.discord.status_display.artist") || "Artist",
                  },
                  {
                    value: "title",
                    label:
                      t("settings.discord.status_display.song") || "Song title",
                  },
                  {
                    value: "artist_title",
                    label:
                      t("settings.discord.status_display.artist_song") ||
                      "Artist - Song",
                  },
                  {
                    value: "title_artist",
                    label:
                      t("settings.discord.status_display.song_artist") ||
                      "Song - Artist",
                  },
                  {
                    value: "app",
                    label: "Refrain",
                  },
                ]}
              />
            ) : (
              <span />
            )
          }
        />

        <SettingRow
          icon={<AdwImageIcon size={20} />}
          title={t("settings.discord.show_artwork.title") || "Track artwork"}
          description={
            t("settings.discord.show_artwork.description") ||
            "Show track or album cover in the Discord activity card."
          }
          titleKey="settings.discord.show_artwork.title"
          descKey="settings.discord.show_artwork.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={showArtwork}
              onChange={setShowArtwork}
              disabled={!enabled}
            />
          }
        />

        <SettingRow
          icon={<AdwUserIcon size={20} />}
          title={
            t("settings.discord.show_artist_image.title") ||
            "Artist Photo Badge"
          }
          description={
            t("settings.discord.show_artist_image.description") ||
            "Display the artist photo in a small circular badge on the bottom corner."
          }
          explained
          titleKey="settings.discord.show_artist_image.title"
          descKey="settings.discord.show_artist_image.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={showArtistSmallImage}
              onChange={setShowArtistSmallImage}
              disabled={!enabled}
            />
          }
        />
      </SettingSection>

      <SettingSection label={t("settings.tabs.playback")}>
        <SettingRow
          icon={<AdwClockIcon size={20} />}
          title={
            t("settings.discord.show_timeline.title") || "Playback timeline"
          }
          description={
            t("settings.discord.show_timeline.description") ||
            "Display interactive progress bar with elapsed and remaining track time."
          }
          explained
          titleKey="settings.discord.show_timeline.title"
          descKey="settings.discord.show_timeline.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={showTime}
              onChange={setShowTime}
              disabled={!enabled}
            />
          }
        />

        <SettingRow
          icon={<AdwPauseIcon size={20} />}
          title={t("settings.discord.show_paused.title") || "Show when paused"}
          description={
            t("settings.discord.show_paused.description") ||
            "Keep status visible on Discord with a paused indicator when music is paused."
          }
          explained
          titleKey="settings.discord.show_paused.title"
          descKey="settings.discord.show_paused.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={showPaused}
              onChange={setShowPaused}
              disabled={!enabled}
            />
          }
        />
      </SettingSection>

      <SettingSection
        label={t("settings.discord.section_buttons") || "Profile buttons"}
      >
        <SettingRow
          icon={<AdwExternalLinkIcon size={20} />}
          title={
            t("settings.discord.show_download_button.title") ||
            "Listen to refrain"
          }
          description={
            t("settings.discord.show_download_button.description") ||
            "Add an interactive button linking to refrain in your Discord profile."
          }
          titleKey="settings.discord.show_download_button.title"
          descKey="settings.discord.show_download_button.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={showDownloadButton}
              onChange={setShowDownloadButton}
              disabled={!enabled}
            />
          }
        />
      </SettingSection>
    </div>
  );
}
