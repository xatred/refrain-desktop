import { motion } from "framer-motion";
import {
  AdwShuffleIcon,
  AdwPreviousIcon,
  AdwNextIcon,
  AdwRepeatIcon,
  AdwRepeatOneIcon,
} from "./AdwaitaPlayerIcons";
import { PlayPauseIcon } from "./morphPlayerIcons";
import { shallowEqual, usePlayerSelector } from "../hooks/usePlayerState";
import { playerEngine } from "../engine/playerEngine";
import { isRadioContext, nextRepeatMode } from "../engine/radioMode";
import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";

const sideButtonClass =
  "inline-flex h-[38px] w-[38px] items-center justify-center text-white/75 transition-all duration-150 ease-out hover:text-white hover:bg-white/[0.08] rounded-full active:scale-[0.94] shrink-0 border-none bg-transparent cursor-pointer";

const skipButtonClass =
  "inline-flex h-[38px] w-[38px] items-center justify-center text-white/85 transition-all duration-150 ease-out hover:text-white hover:bg-white/[0.08] rounded-full active:scale-[0.94] shrink-0 border-none bg-transparent cursor-pointer";

export function FullscreenTransportControls() {
  const player = usePlayerSelector(
    (s) => ({
      status: s.status,
      shuffle: s.shuffle,
      repeat: s.repeat,
      playbackContext: s.playbackContext,
    }),
    shallowEqual,
  );
  const { t } = useTranslation();
  const isPlaying = player.status === "playing";
  const isLoading = player.status === "loading";

  return (
    <div className="flex w-full items-center justify-center gap-[18px]">
      <button
        type="button"
        aria-label={
          player.shuffle ? t("player.shuffle_on") : t("player.shuffle_off")
        }
        title={
          player.shuffle ? t("player.shuffle_on") : t("player.shuffle_off")
        }
        onClick={() => playerEngine.setShuffle(!player.shuffle)}
        className={cn(
          sideButtonClass,
          player.shuffle && "bg-white/[0.14] !text-white !opacity-100",
        )}
      >
        <AdwShuffleIcon className="w-[21px] h-[21px]" />
      </button>

      <button
        type="button"
        aria-label="Previous track"
        onClick={() => void playerEngine.skipPrevious()}
        className={skipButtonClass}
      >
        <AdwPreviousIcon className="w-[18px] h-[18px]" />
      </button>

      <motion.button
        type="button"
        aria-label={isPlaying ? "Pause" : "Play"}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 520, damping: 28 }}
        onClick={() => void playerEngine.togglePlayPause()}
        className="inline-flex h-[50px] w-[50px] items-center justify-center rounded-full bg-white text-black shadow-xl border-none cursor-pointer"
      >
        <PlayPauseIcon isPlaying={isPlaying} isLoading={isLoading} size={22} />
      </motion.button>

      <button
        type="button"
        aria-label="Next track"
        onClick={() => void playerEngine.skipNext()}
        className={skipButtonClass}
      >
        <AdwNextIcon className="w-[18px] h-[18px]" />
      </button>

      <button
        type="button"
        aria-label="Repeat"
        onClick={() =>
          playerEngine.setRepeat(
            nextRepeatMode(
              player.repeat,
              isRadioContext(player.playbackContext),
            ),
          )
        }
        className={cn(
          sideButtonClass,
          player.repeat !== "off" && "bg-white/[0.14] !text-white !opacity-100",
        )}
      >
        {player.repeat === "one" ? (
          <AdwRepeatOneIcon size={20} />
        ) : (
          <AdwRepeatIcon size={20} />
        )}
      </button>
    </div>
  );
}
