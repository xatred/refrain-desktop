import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";
import { usePlayerSelector } from "../hooks/usePlayerState";
import { playerEngine } from "../engine/playerEngine";
import { toVolumeGain, toVolumeLevel } from "../engine/volume";

export interface VolumeColumnProps {
  onDraggingChange?: (dragging: boolean) => void;
}

const WHEEL_STEP = 0.04;
const KEY_STEP = 0.05;

const clampLevel = (level: number) => Math.min(1, Math.max(0, level));

export function VolumeColumn({ onDraggingChange }: VolumeColumnProps) {
  const { t } = useTranslation();
  const volume = usePlayerSelector((s) => s.volume);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragLevel, setDragLevel] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const isDragging = dragLevel !== null;
  const isActive = hovered || isDragging;
  const level = dragLevel ?? toVolumeLevel(volume);
  const percent = Math.round(level * 100);

  const apply = (next: number) => {
    const clamped = clampLevel(next);
    playerEngine.setVolume(toVolumeGain(clamped));
    return clamped;
  };

  // Bottom is 0%, top is 100% (снизу вверх)
  const levelAt = (clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.height === 0) return level;
    return clampLevel((rect.bottom - clientY) / rect.height);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragLevel(apply(levelAt(event.clientY)));
    onDraggingChange?.(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragLevel === null) return;
    setDragLevel(apply(levelAt(event.clientY)));
  };

  const handlePointerUp = () => {
    if (dragLevel === null) return;
    setDragLevel(null);
    onDraggingChange?.(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next =
      event.key === "ArrowUp" || event.key === "ArrowRight"
        ? level + KEY_STEP
        : event.key === "ArrowDown" || event.key === "ArrowLeft"
          ? level - KEY_STEP
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? 1
              : null;
    if (next === null) return;
    event.preventDefault();
    apply(next);
  };

  return (
    <div
      className="prevent-seek flex w-full flex-col items-center justify-between gap-2.5 pb-1 select-none"
      onWheel={(event) => {
        event.preventDefault();
        apply(level + (event.deltaY < 0 ? WHEEL_STEP : -WHEEL_STEP));
      }}
    >
      {/* Top: Percentage */}
      <span
        className={cn(
          "text-[11px] font-semibold tabular-nums tracking-tight select-none text-center transition-colors duration-150",
          isActive ? "text-text-primary" : "text-text-secondary",
        )}
      >
        {percent}%
      </span>

      {/* Middle: Vertical Slider Track (bottom-up) */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={t("player.volume") || "Громкость"}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex h-[112px] w-[28px] cursor-pointer items-center justify-center touch-none outline-none"
      >
        <motion.div
          initial={false}
          animate={{
            scaleX: isDragging ? 1.55 : hovered ? 1.35 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 440,
            damping: 26,
            mass: 0.7,
          }}
          className={cn(
            "relative flex h-full w-[5px] origin-center flex-col justify-end overflow-hidden rounded-full transition-colors duration-150",
            isActive
              ? "bg-black/[0.16] dark:bg-white/[0.19]"
              : "bg-black/[0.11] dark:bg-white/[0.13]",
          )}
        >
          <div
            className={cn(
              "w-full rounded-full bg-adw-accent",
              !isDragging && "transition-[height] duration-75 ease-out",
            )}
            style={{ height: `${percent}%` }}
          />
        </motion.div>

        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-1/2 -translate-x-1/2 translate-y-1/2",
            !isDragging && "transition-[bottom] duration-75 ease-out",
          )}
          style={{ bottom: `${percent}%` }}
        >
          <motion.div
            initial={false}
            animate={{
              scale: isDragging ? 1.18 : hovered ? 1.06 : 1,
            }}
            transition={{
              type: "spring",
              stiffness: 480,
              damping: 26,
              mass: 0.65,
            }}
            className="h-[12px] w-[12px] rounded-full bg-white ring-[2px] ring-adw-accent shadow-xs"
          />
        </div>
      </div>
    </div>
  );
}
