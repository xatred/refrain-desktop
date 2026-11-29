export const BRAND_LOGO_PATH_BACK =
  "M807.299 564.667C826.687 584.833 816.952 618.391 789.869 624.75L599.22 669.515C592.847 671.011 587.013 674.23 582.348 678.823L442.713 816.31C422.692 836.022 388.766 825.943 382.453 798.407L338.42 606.351C336.949 599.935 333.759 594.035 329.197 589.29L192.717 447.334C173.329 427.168 183.065 393.61 210.148 387.251L400.796 342.486C407.169 340.99 413.004 337.771 417.669 333.178L557.304 195.691C577.324 175.979 611.251 186.058 617.564 213.594L661.597 405.65C663.068 412.066 666.257 417.966 670.82 422.711L807.299 564.667Z";

export const BRAND_LOGO_PATH_FRONT =
  "M246.179 690.566C218.351 690.849 200.992 660.42 215.148 636.173L314.611 465.809C317.936 460.115 319.659 453.619 319.593 447.026L317.633 249.694C317.353 221.455 347.832 203.647 371.858 218.012L539.748 318.396C545.357 321.75 551.777 323.488 558.312 323.421L753.836 321.432C781.664 321.149 799.023 351.578 784.867 375.825L685.404 546.189C682.079 551.883 680.356 558.379 680.422 564.972L682.382 762.304C682.662 790.543 652.183 808.351 628.157 793.986L460.267 693.602C454.658 690.248 448.238 688.51 441.703 688.577L246.179 690.566Z";

export function buildBrandLogoDataUrl({
  gradientStart,
  gradientEnd,
  background,
}: {
  gradientStart: string;
  gradientEnd: string;
  background?: string;
}): string {
  const bgMarkup = background
    ? `<rect width="1000" height="1000" fill="${background}"/>`
    : "";
  const strokeBridge = background
    ? `<path d="${BRAND_LOGO_PATH_FRONT}" stroke="${background}" stroke-width="36" stroke-linejoin="round" stroke-linecap="round" fill="${background}"/>`
    : "";
  const svg = `<svg width="1000" height="1000" viewBox="0 0 1000 1000" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g0" x1="954.324" y1="254.928" x2="352.867" y2="1003.79" gradientUnits="userSpaceOnUse"><stop stop-color="${gradientStart}"/><stop offset="1" stop-color="${gradientEnd}"/></linearGradient><linearGradient id="g1" x1="366.031" y1="1012" x2="231.468" y2="56.6961" gradientUnits="userSpaceOnUse"><stop stop-color="${gradientStart}"/><stop offset="1" stop-color="${gradientEnd}"/></linearGradient><mask id="m0"><rect width="1000" height="1000" fill="white"/><path d="${BRAND_LOGO_PATH_FRONT}" fill="black" stroke="black" stroke-width="36" stroke-linejoin="round" stroke-linecap="round"/></mask></defs>${bgMarkup}<path d="${BRAND_LOGO_PATH_BACK}" fill="url(#g0)" mask="url(#m0)"/>${strokeBridge}<path d="${BRAND_LOGO_PATH_FRONT}" fill="url(#g1)"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
