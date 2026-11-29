import { useEffect } from "react";
import { useTheme } from "next-themes";
import {
  getAccentPreset,
  useAccentColorStore,
  type AccentColorId,
} from "@/shared/lib";
import { buildBrandLogoDataUrl } from "@/shared/lib/brandLogo";

interface IconLayout {
  canvas: number;
  inset: number;
  radius: number;
  shadow: boolean;
}

const FULL_BLEED: IconLayout = {
  canvas: 512,
  inset: 0,
  radius: 112,
  shadow: false,
};

const MAC_DOCK: IconLayout = {
  canvas: 1024,
  inset: 100,
  radius: 185,
  shadow: true,
};

function loadSvgImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  return new Promise((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load logo for icon"));
    img.src = src;
  });
}

async function renderIconDataUrl(
  isLight: boolean,
  accentColor: AccentColorId,
  layout: IconLayout,
): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = layout.canvas;
  canvas.height = layout.canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const size = layout.canvas - layout.inset * 2;
  const inset = layout.inset;
  const radius = layout.radius;

  if (layout.shadow) {
    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(inset, inset, size, size, radius);
    } else {
      ctx.rect(inset, inset, size, size);
    }
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = isLight ? "#ffffff" : "#242424";
    ctx.fill();
    ctx.restore();
  }

  // Clip to rounded icon shape
  ctx.save();
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(inset, inset, size, size, radius);
  } else {
    ctx.rect(inset, inset, size, size);
  }
  ctx.clip();

  // Draw theme- and accent-specific logo
  const preset = getAccentPreset(accentColor);
  const logoSrc = buildBrandLogoDataUrl({
    gradientStart: preset.gradientStart,
    gradientEnd: preset.gradientEnd,
    background: isLight ? "#ffffff" : "#242424",
  });
  const img = await loadSvgImage(logoSrc);
  ctx.drawImage(img, inset, inset, size, size);

  // Subtle inner border stroke
  ctx.lineWidth = layout.canvas > 512 ? 4 : 2;
  ctx.strokeStyle = isLight
    ? "rgba(0, 0, 0, 0.08)"
    : "rgba(255, 255, 255, 0.08)";
  ctx.stroke();

  ctx.restore();

  return canvas.toDataURL("image/png");
}

export function useAppIconSync() {
  const { theme, resolvedTheme } = useTheme();
  const accentColor = useAccentColorStore((s) => s.accentColor);

  useEffect(() => {
    const isLight = (resolvedTheme || theme) === "light";
    let active = true;

    const layout =
      window.refrainElectron?.platform === "darwin" ? MAC_DOCK : FULL_BLEED;

    void renderIconDataUrl(isLight, accentColor, layout).then((dataUrl) => {
      if (!active || !dataUrl) return;

      if (window.refrainElectron?.setAppIcon) {
        window.refrainElectron.setAppIcon(dataUrl, {
          isDefault: true,
        });
      }

      let favicon =
        document.querySelector<HTMLLinkElement>("link[rel~='icon']");
      if (!favicon) {
        favicon = document.createElement("link");
        favicon.rel = "icon";
        document.head.appendChild(favicon);
      }
      favicon.href = dataUrl;
    });

    return () => {
      active = false;
    };
  }, [theme, resolvedTheme, accentColor]);
}
