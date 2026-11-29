import type { PointerEvent } from "react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib";
import { AdwHeartIcon } from "./AdwaitaPlayerIcons";

export interface AnimatedLikeButtonProps {
  trackId?: string;
  liked: boolean;
  size?: number;
  burstRadius?: number;
  ariaLabel: string;
  onClick: () => void;
  onPointerDown?: (e: PointerEvent<HTMLButtonElement>) => void;
  className?: string;
  iconClassName?: string;
}

const BURST_PARTICLES = [
  { angle: -90, radiusFactor: 1.0, size: 3.5, delay: 0.02 },
  { angle: -38, radiusFactor: 0.9, size: 2.5, delay: 0.05 },
  { angle: 12, radiusFactor: 1.0, size: 3, delay: 0.03 },
  { angle: 64, radiusFactor: 0.88, size: 2.5, delay: 0.06 },
  { angle: 118, radiusFactor: 0.96, size: 3.5, delay: 0.03 },
  { angle: 170, radiusFactor: 0.9, size: 2.5, delay: 0.05 },
  { angle: 222, radiusFactor: 0.98, size: 3, delay: 0.02 },
].map((p) => {
  const rad = (p.angle * Math.PI) / 180;
  return {
    ...p,
    cos: Math.cos(rad),
    sin: Math.sin(rad),
  };
});

/**
 * Tactile heart button with spring fill morph, ring pulse, and micro-sparkle burst
 * on liking the active track (suppressed on track switches).
 */
export function AnimatedLikeButton({
  trackId,
  liked,
  size = 17,
  burstRadius = 15,
  ariaLabel,
  onClick,
  onPointerDown,
  className,
  iconClassName,
}: AnimatedLikeButtonProps) {
  const reducedMotion = useReducedMotion();
  const [prev, setPrev] = useState({ trackId, liked });
  const [animState, setAnimState] = useState<"idle" | "like" | "unlike">(
    "idle",
  );
  const [burstSeq, setBurstSeq] = useState(0);

  if (prev.trackId !== trackId) {
    setPrev({ trackId, liked });
    if (animState !== "idle") setAnimState("idle");
  } else if (prev.liked !== liked) {
    setPrev({ trackId, liked });
    setAnimState(liked ? "like" : "unlike");
    setBurstSeq((n) => n + 1);
  }

  const showBurst = !reducedMotion && animState === "like" && burstSeq > 0;

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={liked}
      whileTap={reducedMotion ? undefined : { scale: 0.86 }}
      transition={{ duration: 0.12 }}
      onPointerDown={onPointerDown}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full border-none cursor-pointer transition-colors duration-200 select-none shrink-0",
        className,
      )}
    >
      {showBurst && (
        <motion.span
          key={`ring-${burstSeq}`}
          aria-hidden="true"
          data-like-burst="ring"
          initial={{ scale: 0.45, opacity: 0.72 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-current"
        />
      )}

      {showBurst &&
        BURST_PARTICLES.map((particle, index) => (
          <motion.span
            key={`p-${burstSeq}-${index}`}
            aria-hidden="true"
            data-like-burst="particle"
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{
              x: [
                0,
                particle.cos * burstRadius * particle.radiusFactor * 0.8,
                particle.cos * burstRadius * particle.radiusFactor,
              ],
              y: [
                0,
                particle.sin * burstRadius * particle.radiusFactor * 0.8,
                particle.sin * burstRadius * particle.radiusFactor,
              ],
              scale: [0, 1.15, 0],
              opacity: [0, 0.95, 0],
            }}
            transition={{
              duration: 0.46,
              delay: particle.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ width: particle.size, height: particle.size }}
            className="pointer-events-none absolute rounded-full bg-current"
          />
        ))}

      <motion.span
        key={
          animState === "idle" || reducedMotion
            ? "heart-steady"
            : `heart-${animState}-${burstSeq}`
        }
        animate={
          reducedMotion || animState === "idle"
            ? undefined
            : animState === "like"
              ? {
                  scale: [1, 0.72, 1.28, 0.95, 1],
                  rotate: [0, -10, 7, 0],
                }
              : {
                  scale: [1, 0.82, 1.03, 1],
                }
        }
        transition={
          animState === "like"
            ? {
                duration: 0.42,
                times: [0, 0.18, 0.52, 0.8, 1],
                ease: "easeOut",
              }
            : { duration: 0.24, ease: "easeOut" }
        }
        className={cn(
          "relative inline-flex items-center justify-center",
          iconClassName,
        )}
        style={{ width: size, height: size }}
      >
        <AdwHeartIcon
          size={size}
          filled={false}
          className={cn(
            "transition-opacity duration-150",
            liked ? "opacity-0" : "opacity-100",
          )}
        />
        <AnimatePresence initial={false}>
          {liked && (
            <motion.span
              key="filled-heart"
              initial={
                reducedMotion ? { opacity: 0 } : { scale: 0.2, opacity: 0 }
              }
              animate={{ scale: 1, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { scale: 0.3, opacity: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0.15 }
                  : {
                      type: "spring",
                      stiffness: 520,
                      damping: 22,
                    }
              }
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              <AdwHeartIcon size={size} filled />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </motion.button>
  );
}
