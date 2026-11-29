import { useTranslation } from "@/languages";
import { Dialog, DialogActions, DialogButton } from "@/shared/ui";
import ActivationPanel from "./ActivationPanel";
import { useYoutubeSignInStore } from "../store/youtubeSignInStore";
import { useYoutubeSignInPrompt } from "../hooks/useYoutubeSignInPrompt";

const ACTIVATE_URL = "https://yt.be/activate";

export default function YoutubeSignInNotice() {
  useYoutubeSignInPrompt();
  const { t } = useTranslation();
  const open = useYoutubeSignInStore((state) => state.open);
  const phase = useYoutubeSignInStore((state) => state.phase);
  const code = useYoutubeSignInStore((state) => state.code);
  const dismiss = useYoutubeSignInStore((state) => state.dismiss);
  const retry = useYoutubeSignInStore((state) => state.retry);
  const failed = phase === "error";

  const statusText = failed
    ? t("youtube_auth.failed_hint") || "Не удалось получить код подтверждения"
    : t("youtube_auth.waiting") || "Ожидание входа…";

  const handleOpenBrowser = () => {
    const url = code?.activationUrl || code?.verificationUrl || ACTIVATE_URL;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) dismiss();
      }}
      maxWidth={360}
      zIndex={9998}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-live="polite"
        data-no-window-drag
        className="flex flex-col items-center gap-[16px] px-[20px] pb-[20px] select-none text-center"
      >
        <div className="flex flex-col gap-[5px]">
          <h2 className="m-0 text-heading font-[600] leading-[1.2] tracking-[-0.01em] text-text-primary">
            {t("youtube_auth.title") || "Вход в YouTube"}
          </h2>
          <p className="m-0 max-w-[270px] mx-auto text-body leading-[1.45] text-text-tertiary">
            {t("youtube_auth.prompt_hint") ||
              "Отсканируйте QR-код телефоном или откройте вход в браузере."}
          </p>
        </div>

        <ActivationPanel code={code} statusText={statusText} />

        <DialogActions>
          <DialogButton onClick={dismiss}>
            {t("youtube_auth.not_now") || "Не сейчас"}
          </DialogButton>
          {failed ? (
            <DialogButton variant="primary" onClick={retry}>
              {t("youtube_auth.retry") || "Попробовать снова"}
            </DialogButton>
          ) : (
            <DialogButton
              variant="primary"
              disabled={!code?.activationUrl && !code?.verificationUrl}
              onClick={handleOpenBrowser}
            >
              {t("youtube_auth.open_browser") || "Открыть в браузере"}
            </DialogButton>
          )}
        </DialogActions>
      </div>
    </Dialog>
  );
}
