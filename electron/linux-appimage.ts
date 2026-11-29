import fs from "node:fs";
import path from "node:path";

export function resolveLinuxDataHome(
  env: NodeJS.ProcessEnv,
  homedir: string,
): string {
  const xdg = env.XDG_DATA_HOME;
  if (xdg && path.isAbsolute(xdg)) return xdg;
  return path.join(homedir, ".local", "share");
}

/** Escapes a path inside double quotes per the Freedesktop Desktop Entry spec. */
export function formatDesktopExecArg(filePath: string): string {
  const escaped = filePath
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\$/g, "\\$")
    .replace(/`/g, "\\`")
    .replace(/%/g, "%%");
  return `"${escaped}"`;
}

export interface AppImageDesktopOptions {
  appImagePath: string;
  desktopName: string;
  productName?: string;
  comment?: string;
}

export function buildAppImageDesktopEntry({
  appImagePath,
  desktopName,
  productName = "refrain",
  comment = "Modern desktop music streaming player",
}: AppImageDesktopOptions): string {
  const cleanName = desktopName.trim() || "refrain";
  return [
    "[Desktop Entry]",
    `Name=${productName}`,
    `Comment=${comment}`,
    `Exec=${formatDesktopExecArg(appImagePath)} %U`,
    `TryExec=${appImagePath}`,
    `Icon=${cleanName}`,
    "Type=Application",
    "Terminal=false",
    "Categories=AudioVideo;Audio;Player;",
    "MimeType=x-scheme-handler/refrain;",
    `StartupWMClass=${cleanName}`,
    "StartupNotify=true",
    "",
  ].join("\n");
}

export async function ensureAppImageDesktopFile(options: {
  dataHome: string;
  appImagePath: string;
  desktopName: string;
}): Promise<{ filePath: string; updated: boolean }> {
  const cleanName = options.desktopName.trim() || "refrain";
  const appsDir = path.join(options.dataHome, "applications");
  const filePath = path.join(appsDir, `${cleanName}.desktop`);
  const content = buildAppImageDesktopEntry({
    appImagePath: options.appImagePath,
    desktopName: cleanName,
  });

  let existing: string | null = null;
  try {
    existing = await fs.promises.readFile(filePath, "utf8");
  } catch {}

  if (existing === content) {
    return { filePath, updated: false };
  }

  await fs.promises.mkdir(appsDir, { recursive: true });
  await fs.promises.writeFile(filePath, content, { mode: 0o755 });
  return { filePath, updated: true };
}
