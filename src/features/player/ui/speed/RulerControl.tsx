import { useTranslation } from "@/languages";
import { TickRuler } from "./TickRuler";
import { StepperRow } from "./StepperRow";
import { playRulerTick } from "./rulerTickSound";

export interface RulerControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  neutral?: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}

export function RulerControl({
  label,
  value,
  min,
  max,
  step,
  neutral,
  format,
  onChange,
}: RulerControlProps) {
  const { t } = useTranslation();
  const valueText = format(value);
  const isModified = neutral !== undefined && Math.abs(value - neutral) > 0.001;
  const applyNext = (raw: number, forceMajor = false) => {
    const next = Math.min(max, Math.max(min, Number(raw.toFixed(3))));
    if (next === value) return;
    const index = Math.round((next - min) / step);
    playRulerTick({ major: forceMajor || Math.abs(index) % 2 === 0 });
    onChange(next);
  };
  const shift = (delta: number) => applyNext(value + delta);

  return (
    <section className="flex flex-col gap-[8px] rounded-[12px] border border-black/[0.06] dark:border-white/[0.09] bg-black/[0.025] dark:bg-white/[0.045] p-[10px]">
      <div className="flex items-center justify-between gap-[8px]">
        <span className="text-[12px] font-[600] text-text-primary">
          {label}
        </span>
        <StepperRow
          valueText={valueText}
          decreaseLabel={t("player.decrease") || "Decrease"}
          increaseLabel={t("player.increase") || "Increase"}
          canDecrease={value > min}
          canIncrease={value < max}
          isModified={isModified}
          onDecrease={() => shift(-step)}
          onIncrease={() => shift(step)}
          onReset={
            neutral === undefined ? undefined : () => applyNext(neutral, true)
          }
        />
      </div>
      <TickRuler
        value={value}
        min={min}
        max={max}
        step={step}
        ariaLabel={label}
        valueText={valueText}
        onChange={onChange}
      />
    </section>
  );
}
