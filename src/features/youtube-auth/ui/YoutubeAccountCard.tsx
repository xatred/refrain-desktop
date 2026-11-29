import { useState } from "react";
import { useTranslation } from "@/languages";
import {
  AccountCard,
  Dialog,
  DialogActions,
  DialogButton,
  DialogHeader,
  YoutubeBrandIcon,
} from "@/shared/ui";
import { signOutYoutube } from "@/shared/youtube";
import { useYoutubeAccount } from "../hooks/useYoutubeAccount";
import { useYoutubeSignInStore } from "../store/youtubeSignInStore";
import YoutubeAccountSwitcher from "./YoutubeAccountSwitcher";

export default function YoutubeAccountCard() {
  const { t } = useTranslation();
  const { signedIn, account, accounts, loading } = useYoutubeAccount();
  const showSignIn = useYoutubeSignInStore((state) => state.show);
  const [signingOut, setSigningOut] = useState(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);

  const signOut = () => {
    setSigningOut(true);
    void signOutYoutube().finally(() => setSigningOut(false));
  };

  const title = signedIn
    ? (account?.name ?? "")
    : t("settings.youtube.signed_out_title") || "Вход не выполнен";
  const subtitle = signedIn
    ? (account?.email ?? account?.handle ?? "")
    : t("settings.youtube.signed_out_description") ||
      "Войдите, чтобы воспроизведение YouTube работало без ошибок";

  return (
    <>
      <AccountCard
        avatarUrl={account?.photoUrl}
        placeholderIcon={
          <YoutubeBrandIcon size={26} className="text-text-primary" />
        }
        statusBadge={
          signedIn ? (
            <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full bg-adw-accent ring-2 ring-bg-surface dark:ring-[#242424] z-10" />
          ) : null
        }
        title={title}
        titleAccessory={
          signedIn && accounts.length > 1 ? (
            <YoutubeAccountSwitcher accounts={accounts} />
          ) : undefined
        }
        subtitle={subtitle}
        loading={loading}
        action={
          signedIn ? (
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="px-3.5 py-1.5 rounded-[9px] text-[12px] font-medium text-text-secondary hover:text-text-primary bg-black/5 dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/[0.1] transition-colors border-0 cursor-pointer disabled:opacity-50"
            >
              {t("settings.youtube.sign_out") || "Отключить"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDisclaimerOpen(true)}
              className="h-[32px] px-4 rounded-[9px] bg-adw-accent hover:bg-adw-accent-hover active:bg-adw-accent-active text-white text-[13px] font-medium transition-all cursor-pointer border-0 shadow-xs shrink-0 active:scale-[0.98]"
            >
              {t("settings.youtube.sign_in") || "Войти"}
            </button>
          )
        }
      />

      <Dialog
        open={disclaimerOpen}
        onOpenChange={setDisclaimerOpen}
        maxWidth={410}
      >
        <div
          data-no-window-drag
          className="flex flex-col gap-[18px] px-[20px] pb-[20px] select-none"
        >
          <DialogHeader
            title={
              t("youtube_auth.optional_notice_title") ||
              "Привязка аккаунта не обязательна"
            }
            description={
              t("youtube_auth.optional_notice_desc") ||
              "Пока музыка воспроизводится без ошибок, привязывать личный аккаунт YouTube не нужно — плеер работает автономно. Вход требуется только при блокировках аудиопотоков со стороны YouTube или для доступа к личным плейлистам."
            }
            trailing={
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-fill text-text-primary">
                <YoutubeBrandIcon size={20} />
              </div>
            }
          />
          <DialogActions>
            <DialogButton onClick={() => setDisclaimerOpen(false)}>
              {t("common.cancel") || "Отмена"}
            </DialogButton>
            <DialogButton
              variant="primary"
              onClick={() => {
                setDisclaimerOpen(false);
                showSignIn("manual");
              }}
            >
              {t("youtube_auth.continue_sign_in") || "Всё равно войти"}
            </DialogButton>
          </DialogActions>
        </div>
      </Dialog>
    </>
  );
}
