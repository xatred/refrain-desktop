import { PresetPills } from "@/shared/ui/PresetPills";

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  fullWidth = false,
  className,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <PresetPills<T>
      options={options}
      value={value}
      onChange={onChange}
      ariaLabel={ariaLabel}
      disabled={disabled}
      size="md"
      fill={fullWidth}
      className={className}
    />
  );
}
