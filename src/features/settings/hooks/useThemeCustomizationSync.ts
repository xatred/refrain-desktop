import { useEffect } from "react";
import { applyAccentColorToRoot } from "@/shared/lib";
import {
  useAccentColorStore,
  useEffectiveCoverGlow,
} from "../store/customizationStore";

export function useThemeCustomizationSync() {
  const coverGlow = useEffectiveCoverGlow();
  const accentColor = useAccentColorStore((s) => s.accentColor);

  useEffect(() => {
    document.documentElement.dataset.coverGlow = coverGlow ? "on" : "off";
  }, [coverGlow]);

  useEffect(() => {
    applyAccentColorToRoot(accentColor);
  }, [accentColor]);
}
