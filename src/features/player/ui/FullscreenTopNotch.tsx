import type { ReactNode } from "react";

interface FullscreenTopNotchProps {
  children: ReactNode;
}

export function FullscreenTopNotch({ children }: FullscreenTopNotchProps) {
  return (
    <div className="pointer-events-auto inline-flex items-center gap-1.5">
      {children}
    </div>
  );
}
