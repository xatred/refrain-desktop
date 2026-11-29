import { useTranslation } from "@/languages";
import { AccountCard, DiscordBrandIcon } from "@/shared/ui";
import { useDiscordStatus } from "../hooks/useDiscordStatus";
import { useDiscordSettingsStore } from "../store/discordSettingsStore";

export default function DiscordAccountCard() {
  const { t } = useTranslation();
  const { status, loading } = useDiscordStatus();
  const enabled = useDiscordSettingsStore((state) => state.enabled);

  const title = status.connected
    ? status.username || "Discord"
    : t("settings.discord.status.disconnected") || "Discord not connected";

  const connectedLabel = status.viaArrpc
    ? t("settings.discord.status.via_arrpc") || "Connected via arRPC"
    : t("settings.discord.status.ready") || "Готово";

  const subtitle = !enabled
    ? t("settings.discord.status.disabled") || "Отключено"
    : status.connected
      ? connectedLabel
      : t("settings.discord.status.waiting") || "Ожидание Discord";

  return (
    <AccountCard
      avatarUrl={status.avatarUrl}
      placeholderIcon={
        <DiscordBrandIcon size={26} className="text-text-primary" />
      }
      statusBadge={
        status.connected ? (
          <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full bg-adw-accent ring-2 ring-bg-surface dark:ring-[#242424] z-10" />
        ) : null
      }
      title={title}
      subtitle={subtitle}
      loading={loading}
      action={
        status.connected ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-adw-accent/10 dark:bg-adw-accent/15 text-adw-accent border border-adw-accent/20">
            <span className="size-1.5 rounded-full bg-adw-accent" />
            {t("settings.discord.status.connected_badge") || "Подключено"}
          </span>
        ) : !enabled ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-black/5 dark:bg-white/[0.08] text-text-tertiary border border-transparent">
            <span className="size-1.5 rounded-full bg-neutral-400 dark:bg-neutral-500" />
            {t("settings.discord.status.disabled_badge") || "Отключено"}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
            {t("settings.discord.status.waiting_badge") || "Ожидание"}
          </span>
        )
      }
    />
  );
}
