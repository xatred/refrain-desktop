import type { TvDeviceCode } from "@/shared/youtube";
import ActivationCode from "./ActivationCode";
import QrTile from "./QrTile";

export interface ActivationPanelProps {
  code: TvDeviceCode | null;
  statusText?: string;
}

export default function ActivationPanel({
  code,
  statusText,
}: ActivationPanelProps) {
  return (
    <div className="flex w-full flex-col items-center gap-[10px]">
      <QrTile value={code?.activationUrl ?? null} />
      <ActivationCode code={code?.userCode ?? null} />
      {statusText && (
        <span className="text-[11.5px] leading-none text-text-tertiary">
          {statusText}
        </span>
      )}
    </div>
  );
}
