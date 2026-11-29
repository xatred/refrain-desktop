import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildAppImageDesktopEntry,
  ensureAppImageDesktopFile,
  formatDesktopExecArg,
  resolveLinuxDataHome,
} from "./linux-appimage";

describe("linux-appimage", () => {
  const tmpDirs: string[] = [];

  afterEach(async () => {
    for (const dir of tmpDirs.splice(0)) {
      await fs.promises.rm(dir, { recursive: true, force: true });
    }
  });

  it("resolves XDG_DATA_HOME when absolute and falls back otherwise", () => {
    expect(
      resolveLinuxDataHome({ XDG_DATA_HOME: "/custom/data" }, "/home/user"),
    ).toBe("/custom/data");
    expect(
      resolveLinuxDataHome({ XDG_DATA_HOME: "relative/path" }, "/home/user"),
    ).toBe(path.join("/home/user", ".local", "share"));
    expect(resolveLinuxDataHome({}, "/home/user")).toBe(
      path.join("/home/user", ".local", "share"),
    );
  });

  it("escapes special characters in Desktop Entry Exec arguments", () => {
    expect(
      formatDesktopExecArg("/home/user/Applications/refrain 100%.AppImage"),
    ).toBe('"/home/user/Applications/refrain 100%%.AppImage"');
    expect(formatDesktopExecArg('/tmp/$test`"a\\b')).toBe(
      '"/tmp/\\$test\\`\\"a\\\\b"',
    );
  });

  it("builds a GNOME/Wayland compatible desktop entry with TryExec and StartupWMClass", () => {
    const entry = buildAppImageDesktopEntry({
      appImagePath: "/home/user/Apps/refrain-0.1.0.AppImage",
      desktopName: "refrain",
    });

    expect(entry).toContain('Exec="/home/user/Apps/refrain-0.1.0.AppImage" %U');
    expect(entry).toContain("TryExec=/home/user/Apps/refrain-0.1.0.AppImage");
    expect(entry).toContain("Icon=refrain");
    expect(entry).toContain("StartupWMClass=refrain");
    expect(entry).toContain("MimeType=x-scheme-handler/refrain;");
  });

  it("writes the .desktop file only when missing or changed", async () => {
    const dataHome = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), "refrain-desktop-"),
    );
    tmpDirs.push(dataHome);

    const first = await ensureAppImageDesktopFile({
      dataHome,
      appImagePath: "/tmp/refrain-0.1.0.AppImage",
      desktopName: "refrain",
    });
    expect(first.updated).toBe(true);
    expect(await fs.promises.readFile(first.filePath, "utf8")).toContain(
      "TryExec=/tmp/refrain-0.1.0.AppImage",
    );

    const second = await ensureAppImageDesktopFile({
      dataHome,
      appImagePath: "/tmp/refrain-0.1.0.AppImage",
      desktopName: "refrain",
    });
    expect(second.updated).toBe(false);

    const moved = await ensureAppImageDesktopFile({
      dataHome,
      appImagePath: "/tmp/Applications/refrain-0.2.0.AppImage",
      desktopName: "refrain",
    });
    expect(moved.updated).toBe(true);
    expect(await fs.promises.readFile(moved.filePath, "utf8")).toContain(
      "TryExec=/tmp/Applications/refrain-0.2.0.AppImage",
    );
  });
});
