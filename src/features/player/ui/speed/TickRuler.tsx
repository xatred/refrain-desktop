import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/shared/lib";
import { playRulerTick } from "./rulerTickSound";

export interface TickRulerProps {
  value: number;
  min: number;
  max: number;
  step: number;
  ariaLabel: string;
  valueText: string;
  onChange: (value: number) => void;
}

const TICK_GAP = 8;
const TICK_WIDTH = 3;
const GHOST_TICKS = 24;
const FADE_MASK =
  "linear-gradient(to right, transparent 0, black 22%, black 78%, transparent 100%)";

function snap(value: number, min: number, max: number, step: number): number {
  const stepped = Math.round((value - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number(stepped.toFixed(3))));
}

export function TickRuler({
  value,
  min,
  max,
  step,
  ariaLabel,
  valueText,
  onChange,
}: TickRulerProps) {
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; value: number } | null>(null);
  const count = Math.round((max - min) / step) + 1;
  const activeIndex = Math.round((value - min) / step);

  const lastValueRef = useRef(value);
  lastValueRef.current = value;

  const commit = (next: number) => {
    const snapped = snap(next, min, max, step);
    if (snapped === lastValueRef.current) return;
    lastValueRef.current = snapped;
    const index = Math.round((snapped - min) / step);
    playRulerTick({ major: Math.abs(index) % 2 === 0 });
    onChange(snapped);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, value };
    setDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const origin = dragRef.current;
    if (!origin) return;
    const ticks = (origin.x - event.clientX) / TICK_GAP;
    commit(origin.value + ticks * step);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? step
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
          ? -step
          : 0;
    if (!delta) return;
    event.preventDefault();
    commit(value + delta);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={(event) => {
        if (event.ctrlKey || event.metaKey || event.deltaY === 0) return;
        commit(value + (event.deltaY < 0 ? step : -step));
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative h-[30px] w-full touch-none select-none overflow-hidden rounded-[8px] border border-black/[0.05] dark:border-white/[0.06] bg-white/60 dark:bg-black/25 outline-none focus-visible:ring-2 focus-visible:ring-adw-accent/40",
        dragging ? "cursor-grabbing" : "cursor-grab",
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[3px] z-[2] h-[24px] w-[2px] -translate-x-1/2 rounded-full bg-adw-accent shadow-[0_0_6px_rgba(53,132,228,0.45)]"
      />
      <div
        className="absolute inset-x-0 bottom-[6px] top-[6px]"
        style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
      >
        <div
          className={cn(
            "absolute inset-y-0 left-1/2 flex items-center",
            !dragging && "transition-transform duration-200 ease-out",
          )}
          style={{
            gap: TICK_GAP - TICK_WIDTH,
            transform: `translateX(${-(activeIndex + GHOST_TICKS) * TICK_GAP - TICK_WIDTH / 2}px)`,
          }}
        >
          {Array.from({ length: count + GHOST_TICKS * 2 }, (_, slot) => {
            const index = slot - GHOST_TICKS;
            const isActive = index === activeIndex;
            const isMajor = Math.abs(index) % 2 === 0;
            return (
              <span
                key={slot}
                className={cn(
                  "w-[3px] shrink-0 rounded-full transition-colors duration-200",
                  isActive
                    ? "h-full bg-adw-accent"
                    : isMajor
                      ? "h-[13px] bg-text-primary/35"
                      : "h-[8px] bg-text-primary/20",
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
