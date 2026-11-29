import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  ipcOn,
  ipcHandlers,
  createdTouchBars,
  FakeButton,
  FakeLabel,
  FakeTouchBar,
} = vi.hoisted(() => {
  const ipcOn = new Map<string, (event: unknown, ...args: any[]) => void>();
  const ipcHandlers = new Map<string, () => unknown>();
  const createdTouchBars: Array<{ items: unknown[] }> = [];

  class FakeButton {
    label: string;
    backgroundColor?: string;
    click?: () => void;
    constructor(opts: {
      label: string;
      backgroundColor?: string;
      click?: () => void;
    }) {
      this.label = opts.label;
      this.backgroundColor = opts.backgroundColor;
      this.click = opts.click;
    }
  }

  class FakeLabel {
    label: string;
    constructor(opts: { label: string }) {
      this.label = opts.label;
    }
  }

  class FakeSpacer {
    size: string;
    constructor(opts: { size: string }) {
      this.size = opts.size;
    }
  }

  const FakeTouchBar = Object.assign(
    class {
      items: unknown[];
      constructor(opts: { items: unknown[] }) {
        this.items = opts.items;
        createdTouchBars.push(this);
      }
    },
    {
      TouchBarButton: FakeButton,
      TouchBarLabel: FakeLabel,
      TouchBarSpacer: FakeSpacer,
    },
  );

  return {
    ipcOn,
    ipcHandlers,
    createdTouchBars,
    FakeButton,
    FakeLabel,
    FakeTouchBar,
  };
});

vi.mock("electron", () => ({
  BrowserWindow: vi.fn(),
  TouchBar: FakeTouchBar,
}));

vi.mock("./ipc-guard.js", () => ({
  handleTrusted: (channel: string, handler: () => unknown) => {
    ipcHandlers.set(channel, handler);
  },
  onTrusted: (
    channel: string,
    listener: (event: unknown, ...args: any[]) => void,
  ) => {
    ipcOn.set(channel, listener);
  },
}));

import { TouchBarManager, supportsNativeTouchBar } from "./touchbar";

describe("TouchBarManager", () => {
  beforeEach(() => {
    ipcOn.clear();
    ipcHandlers.clear();
    createdTouchBars.length = 0;
  });

  it("enables native TouchBar on darwin only", () => {
    expect(supportsNativeTouchBar("darwin")).toBe(true);
    expect(supportsNativeTouchBar("linux")).toBe(false);
    expect(supportsNativeTouchBar("win32")).toBe(false);
  });

  it("initializes controls and syncs playback, like, shuffle, repeat and lyrics on macOS", () => {
    const platformSpy = vi
      .spyOn(process, "platform", "get")
      .mockReturnValue("darwin");
    try {
      const sentToMain: Array<{ channel: string; payload?: unknown }> = [];
      const setTouchBar = vi.fn();
      const fakeWindow = {
        isDestroyed: () => false,
        setTouchBar,
        webContents: {
          send: (channel: string, payload?: unknown) => {
            sentToMain.push({ channel, payload });
          },
        },
      };

      const manager = new TouchBarManager();
      manager.setMainWindow(fakeWindow as never);

      expect(setTouchBar).toHaveBeenCalledTimes(1);
      expect(sentToMain).toContainEqual({
        channel: "touchbar:request-sync",
        payload: undefined,
      });

      const bar = createdTouchBars[0]!;
      const buttons = bar.items.filter(
        (item): item is InstanceType<typeof FakeButton> =>
          item instanceof FakeButton,
      );
      expect(buttons.map((b) => b.label)).toEqual([
        "⏮",
        "▶",
        "⏭",
        "♡",
        "⇄",
        "↻",
      ]);

      ipcOn.get("touchbar:update-state")?.(
        {},
        {
          status: "playing",
          track: { title: "Star Roving", artist: "Slowdive" },
          positionMs: 1200,
          durationMs: 320_000,
          volume: 0.8,
          isLiked: true,
          shuffle: true,
          repeat: "one",
          activeLyricText: "Golden hair in the sunlight",
        },
      );

      expect(buttons.map((b) => b.label)).toEqual([
        "⏮",
        "⏸",
        "⏭",
        "♥",
        "⇄",
        "↻1",
      ]);

      const labels = bar.items.filter(
        (item): item is InstanceType<typeof FakeLabel> =>
          item instanceof FakeLabel,
      );
      expect(labels.map((l) => l.label)).toEqual([
        "Star Roving — Slowdive",
        "Golden hair in the sunlight",
      ]);

      buttons[3]!.click?.();
      buttons[4]!.click?.();
      buttons[5]!.click?.();
      expect(sentToMain.slice(-3)).toEqual([
        { channel: "touchbar:action", payload: { type: "like" } },
        { channel: "touchbar:action", payload: { type: "toggleShuffle" } },
        { channel: "touchbar:action", payload: { type: "toggleRepeat" } },
      ]);
    } finally {
      platformSpy.mockRestore();
    }
  });

  it("ignores setTouchBar failure cleanly on unsupported environments", () => {
    const platformSpy = vi
      .spyOn(process, "platform", "get")
      .mockReturnValue("darwin");
    try {
      const manager = new TouchBarManager();
      const fakeWindow = {
        isDestroyed: () => false,
        setTouchBar: () => {
          throw new Error("TouchBar not supported");
        },
        webContents: { send: vi.fn() },
      };

      expect(() => manager.setMainWindow(fakeWindow as never)).not.toThrow();
    } finally {
      platformSpy.mockRestore();
    }
  });

  it("skips TouchBar initialization on non-macOS platforms", () => {
    const platformSpy = vi
      .spyOn(process, "platform", "get")
      .mockReturnValue("linux");
    try {
      const setTouchBar = vi.fn();
      const manager = new TouchBarManager();
      manager.setMainWindow({
        isDestroyed: () => false,
        setTouchBar,
        webContents: { send: vi.fn() },
      } as never);

      expect(setTouchBar).not.toHaveBeenCalled();
    } finally {
      platformSpy.mockRestore();
    }
  });
});
