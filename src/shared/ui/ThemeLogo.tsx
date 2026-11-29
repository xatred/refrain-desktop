import { useId } from "react";
import { cn } from "@/shared/lib";
import {
  BRAND_LOGO_PATH_BACK,
  BRAND_LOGO_PATH_FRONT,
} from "@/shared/lib/brandLogo";

export interface ThemeLogoProps {
  className?: string;
  alt?: string;
  /** Render transparent brand star mark without square background frame. */
  bare?: boolean;
}

export function ThemeLogo({
  className,
  alt = "refrain",
  bare = false,
}: ThemeLogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradBackId = `logo-g0-${uid}`;
  const gradFrontId = `logo-g1-${uid}`;
  const maskId = `logo-mask-${uid}`;

  return (
    <svg
      viewBox="0 0 1000 1000"
      fill="none"
      role="img"
      aria-label={alt}
      className={cn("select-none shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={gradBackId}
          x1="954.324"
          y1="254.928"
          x2="352.867"
          y2="1003.79"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--adw-logo-start, #73CBFF)" />
          <stop offset="1" stopColor="var(--adw-logo-end, #0A5AFF)" />
        </linearGradient>
        <linearGradient
          id={gradFrontId}
          x1="366.031"
          y1="1012"
          x2="231.468"
          y2="56.6961"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--adw-logo-start, #73CBFF)" />
          <stop offset="1" stopColor="var(--adw-logo-end, #0A5AFF)" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="1000" height="1000" fill="white" />
          <path
            d={BRAND_LOGO_PATH_FRONT}
            fill="black"
            stroke="black"
            strokeWidth={36}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </mask>
      </defs>

      {!bare && (
        <rect
          width="1000"
          height="1000"
          className="fill-white dark:fill-[#242424]"
        />
      )}

      <path
        d={BRAND_LOGO_PATH_BACK}
        fill={`url(#${gradBackId})`}
        mask={`url(#${maskId})`}
      />

      {!bare && (
        <path
          d={BRAND_LOGO_PATH_FRONT}
          strokeWidth={36}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="fill-white stroke-white dark:fill-[#242424] dark:stroke-[#242424]"
        />
      )}

      <path d={BRAND_LOGO_PATH_FRONT} fill={`url(#${gradFrontId})`} />
    </svg>
  );
}
