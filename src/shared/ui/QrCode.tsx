import { useMemo } from "react";
import { encode } from "uqr";
import { cn } from "@/shared/lib";

export interface QrCodeProps {
  value: string;
  className?: string;
  label?: string;
  color?: string;
}

function modulesPath(data: boolean[][]): string {
  const parts: string[] = [];
  data.forEach((row, y) =>
    row.forEach((filled, x) => {
      if (filled) parts.push(`M${x} ${y}h1v1h-1z`);
    }),
  );
  return parts.join("");
}

export default function QrCode({
  value,
  className,
  label,
  color = "#000000",
}: QrCodeProps) {
  const { size, path } = useMemo(() => {
    const qr = encode(value || "https://yt.be/activate", {
      ecc: "M",
      border: 0,
    });
    return { size: qr.size, path: modulesPath(qr.data) };
  }, [value]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label ?? value}
      shapeRendering="crispEdges"
      className={cn("block text-neutral-900", className)}
    >
      <path d={path} fill={color} />
    </svg>
  );
}
