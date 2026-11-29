import { useEffect, useRef, useState } from "react";
import TextInput from "@/shared/ui/TextInput";
import { AdwCheckIcon, AdwLinkIcon } from "@/shared/ui";
import { useAddPlaylistTracks, useCreatePlaylist } from "../../hooks";
import { notifyLibraryChanged } from "../../hooks/usePlaylists";
import Dialog from "@/shared/ui/Dialog";
import {
  useToast,
  DialogActions,
  DialogButton,
  DialogHeader,
} from "@/shared/ui";
import { SegmentedControl } from "@/features/settings/ui/controls";
import { useTranslation } from "@/languages";
import { useModalStore } from "../../store/modalStore";
import { useImportStore } from "../../store/importStore";
import { resolveApiErrorMessage } from "@/shared/api";
import { isYoutubeHost } from "@/shared/youtube";

type Tab = "create" | "import";

const TITLE_MAX = 20;

function detectSourceLabel(url: string): string | null {
  try {
    const host = new URL(url.trim()).hostname.replace(/^www\./, "");
    if (isYoutubeHost(host)) return "YouTube";
    if (host === "open.spotify.com") return "Spotify";
    if (host.includes("soundcloud.com") || host === "on.soundcloud.com")
      return "SoundCloud";
    if (host === "music.yandex.ru" || host === "music.yandex.com")
      return "Yandex Music";
    if (host === "music.apple.com") return "Apple Music";
  } catch {
    // not a url yet
  }
  return null;
}

export default function CreatePlaylistModal() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const open = useModalStore((state) => state.createPlaylistOpen);
  const initialUrl = useModalStore((state) => state.createPlaylistInitialUrl);
  const pendingTrack = useModalStore(
    (state) => state.createPlaylistPendingTrack,
  );
  const close = useModalStore((state) => state.closeCreatePlaylist);

  const [tab, setTab] = useState<Tab>("create");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [importUrl, setImportUrl] = useState("");

  const [importing, setImporting] = useState(false);
  const [createError, setCreateError] = useState("");
  const [importError, setImportError] = useState("");

  const titleRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const createPlaylist = useCreatePlaylist();
  const addTrack = useAddPlaylistTracks();

  const detectedSource = detectSourceLabel(importUrl);
  const isCreate = tab === "create";

  const [openedWith, setOpenedWith] = useState<{
    open: boolean;
    initialUrl: typeof initialUrl;
  }>({ open: false, initialUrl });
  if (openedWith.open !== open || openedWith.initialUrl !== initialUrl) {
    setOpenedWith({ open, initialUrl });
    if (open) {
      setTab(initialUrl ? "import" : "create");
      setTitle("");
      setDescription("");
      setShowDescription(false);
      setImportUrl(initialUrl || "");
      setCreateError("");
      setImportError("");
    }
  }

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() =>
      (tab === "import" ? linkRef : titleRef).current?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [open, tab]);

  function switchTab(next: Tab) {
    if (next === tab) return;
    setTab(next);
  }

  async function handleCreate() {
    if (createPlaylist.isPending) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setCreateError(t("common.name_required"));
      return;
    }
    setCreateError("");
    try {
      const playlist = await createPlaylist.mutateAsync({
        title: trimmed.slice(0, TITLE_MAX),
        description: description.trim() || undefined,
      });
      notifyLibraryChanged();

      if (pendingTrack) {
        try {
          await addTrack.mutateAsync({
            playlistId: playlist.id,
            trackId: pendingTrack.id,
          });
          toast(t("common.added_to_playlist"), "checkmark", {
            description: playlist.title || trimmed,
          });
        } catch {
          toast(t("common.failed_add_playlist"), "error");
        }
      }

      close();
    } catch {
      setCreateError(t("common.failed_create_playlist"));
    }
  }

  async function handleImport(overrideUrl?: string) {
    if (importing) return;
    let target = (overrideUrl ?? importUrl).trim();
    if (!target) {
      setImportError(t("common.paste_link_first"));
      return;
    }

    if (!target.startsWith("http://") && !target.startsWith("https://")) {
      target = `https://${target}`;
    }

    try {
      new URL(target);
    } catch {
      setImportError(t("common.unsupported_link"));
      return;
    }

    setImportError("");
    setImporting(true);
    try {
      await useImportStore.getState().startImport(target, pendingTrack);
      close();
    } catch (err: unknown) {
      setImportError(
        resolveApiErrorMessage(err, t, "common.failed_import_playlist"),
      );
    } finally {
      setImporting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (!next ? close() : undefined)}
      maxWidth={440}
      className="!rounded-[16px] !bg-bg-surface dark:!bg-[#282828] !border !border-border-primary/60 dark:!border-white/[0.08] !shadow-2xl !p-0 !pt-5"
    >
      <div className="flex flex-col gap-[16px] px-[20px] pb-[20px]">
        <DialogHeader
          title={t("library.create_playlist") || "Создать плейлист"}
          description={
            isCreate
              ? t("common.create_empty_playlist")
              : t("common.import_playlist_description")
          }
        />

        <SegmentedControl
          fullWidth
          value={tab}
          onChange={switchTab}
          options={[
            { value: "create", label: t("common.from_scratch") || "С нуля" },
            { value: "import", label: t("common.import") || "Импорт" },
          ]}
        />

        {isCreate ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleCreate();
            }}
            className="flex flex-col gap-[12px]"
          >
            <TextInput
              className="!rounded-[10px] !border !border-border-primary/50 !bg-black/5 dark:!bg-[#202020] focus-within:!border-black/30 dark:focus-within:!border-white/30 focus-within:!ring-1 focus-within:!ring-black/10 dark:focus-within:!ring-white/10"
              ref={titleRef}
              placeholder={t("common.playlist_name")}
              value={title}
              maxLength={TITLE_MAX}
              hasError={Boolean(createError)}
              onChange={(e) => {
                setTitle(e.target.value);
                if (createError) setCreateError("");
              }}
              disabled={createPlaylist.isPending}
              rightSlot={
                <span className="text-[11px] text-text-tertiary tabular-nums">
                  {title.length}/{TITLE_MAX}
                </span>
              }
            />

            {showDescription ? (
              <TextInput
                className="!rounded-[10px] !border !border-border-primary/50 !bg-black/5 dark:!bg-[#202020] focus-within:!border-black/30 dark:focus-within:!border-white/30 focus-within:!ring-1 focus-within:!ring-black/10 dark:focus-within:!ring-white/10"
                placeholder={t("common.description_placeholder")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={createPlaylist.isPending}
                autoFocus
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowDescription(true)}
                className="self-start rounded-pill bg-transparent border-0 px-[2px] py-[2px] text-[12.5px] font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
              >
                + {t("common.description_placeholder")}
              </button>
            )}

            {createError && (
              <span className="text-caption text-accent-primary">
                {createError}
              </span>
            )}
            <DialogActions className="mt-[6px]">
              <DialogButton
                type="button"
                onClick={close}
                className="!rounded-[10px]"
              >
                {t("common.cancel")}
              </DialogButton>
              <DialogButton
                type="submit"
                variant="primary"
                className="!rounded-[10px]"
                loading={createPlaylist.isPending}
              >
                {createPlaylist.isPending
                  ? t("common.adding")
                  : t("common.create")}
              </DialogButton>
            </DialogActions>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleImport();
            }}
            className="flex flex-col gap-[12px]"
          >
            <div className="flex flex-col gap-1.5">
              <TextInput
                className="!rounded-[10px] !border !border-black/[0.1] dark:!border-white/[0.08] !bg-black/5 dark:!bg-[#1e1e1e] focus-within:!border-adw-accent focus-within:!ring-1 focus-within:!ring-adw-accent"
                ref={linkRef}
                icon={<AdwLinkIcon size={16} />}
                placeholder={t("common.paste_link_placeholder")}
                value={importUrl}
                hasError={Boolean(importError)}
                onChange={(e) => {
                  setImportUrl(e.target.value);
                  if (importError) setImportError("");
                }}
                disabled={importing}
                rightSlot={
                  detectedSource ? (
                    <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-adw-accent/15 text-adw-accent border border-adw-accent/30 flex items-center gap-1 shrink-0">
                      <AdwCheckIcon size={12} />
                      <span>{detectedSource}</span>
                    </span>
                  ) : null
                }
              />
              <span className="px-1 text-[12px] text-text-tertiary leading-normal">
                {t("common.import_sources_hint")}
              </span>
            </div>
            {importError && (
              <span className="text-caption text-accent-primary">
                {importError}
              </span>
            )}
            <DialogActions className="mt-[6px]">
              <DialogButton
                type="button"
                onClick={close}
                className="!rounded-[10px]"
              >
                {t("common.cancel")}
              </DialogButton>
              <DialogButton
                type="submit"
                variant="primary"
                className="!rounded-[10px]"
                loading={importing}
              >
                {importing ? t("common.importing") : t("common.import")}
              </DialogButton>
            </DialogActions>
          </form>
        )}
      </div>
    </Dialog>
  );
}
