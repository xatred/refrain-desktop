import { BrowserWindow, TouchBar } from "electron";
import { handleTrusted, onTrusted } from "./ipc-guard.js";

export interface TouchBarTrackInfo {
  id?: string;
  title: string;
  artist: string;
  album?: string;
  cover?: string | null;
  durationMs?: number;
}

export interface TouchBarActiveLine {
  text: string;
  timeMs: number;
  durationMs?: number;
  isInstrumental?: boolean;
}

export interface TouchBarStatePayload {
  status: "playing" | "paused" | "loading" | "buffering" | "idle" | "error";
  track: TouchBarTrackInfo | null;
  positionMs: number;
  durationMs: number;
  volume: number;
  isLiked: boolean;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  activeLine?: TouchBarActiveLine | null;
  activeLyricText?: string;
  nextLyricText?: string;
  offsetMs?: number;
  currentRoute?: string;
  isFullscreen?: boolean;
  hasSyncedLyrics?: boolean;
  syncedLines?: TouchBarActiveLine[];
  activeIndex?: number;
}

export interface TouchBarAction {
  type:
    | "togglePlay"
    | "play"
    | "pause"
    | "next"
    | "prev"
    | "seek"
    | "like"
    | "volume"
    | "adjustOffset"
    | "navigate"
    | "toggleShuffle"
    | "toggleRepeat"
    | "toggleFullscreen"
    | "restoreMainWindow";
  payload?: any;
}

const SURFACE_BTN_BG = "#2c2c2e";
const ACTIVE_ACCENT_BG = "#1b6b3a";
const LIKE_ACTIVE_BG = "#b91c1c";

function truncateTouchBarText(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, Math.max(1, maxLength - 1))}…`;
}

export function supportsNativeTouchBar(
  platform: NodeJS.Platform = process.platform,
): boolean {
  return platform === "darwin";
}

export class TouchBarManager {
  private mainWindow: BrowserWindow | null = null;
  private latestState: TouchBarStatePayload | null = null;

  private nativeTouchBar: any = null;
  private nativePlayBtn: any = null;
  private nativeLikeBtn: any = null;
  private nativeShuffleBtn: any = null;
  private nativeRepeatBtn: any = null;
  private nativeTrackLabel: any = null;
  private nativeLyricsLabel: any = null;

  constructor() {
    this.registerIpcHandlers();
  }

  public setMainWindow(win: BrowserWindow | null) {
    this.mainWindow = win;
    if (this.mainWindow && supportsNativeTouchBar()) {
      this.initNativeTouchBar();
    }
  }

  private initNativeTouchBar() {
    if (
      !TouchBar ||
      !this.mainWindow ||
      this.mainWindow.isDestroyed() ||
      typeof this.mainWindow.setTouchBar !== "function"
    ) {
      return;
    }

    try {
      const { TouchBarButton, TouchBarLabel, TouchBarSpacer } = TouchBar;

      this.nativePlayBtn = new TouchBarButton({
        label: "▶",
        backgroundColor: SURFACE_BTN_BG,
        click: () => {
          this.forwardAction({ type: "togglePlay" });
        },
      });

      const prevBtn = new TouchBarButton({
        label: "⏮",
        backgroundColor: SURFACE_BTN_BG,
        click: () => {
          this.forwardAction({ type: "prev" });
        },
      });

      const nextBtn = new TouchBarButton({
        label: "⏭",
        backgroundColor: SURFACE_BTN_BG,
        click: () => {
          this.forwardAction({ type: "next" });
        },
      });

      this.nativeLikeBtn = new TouchBarButton({
        label: "♡",
        backgroundColor: SURFACE_BTN_BG,
        click: () => {
          this.forwardAction({ type: "like" });
        },
      });

      this.nativeShuffleBtn = new TouchBarButton({
        label: "⇄",
        backgroundColor: SURFACE_BTN_BG,
        click: () => {
          this.forwardAction({ type: "toggleShuffle" });
        },
      });

      this.nativeRepeatBtn = new TouchBarButton({
        label: "↻",
        backgroundColor: SURFACE_BTN_BG,
        click: () => {
          this.forwardAction({ type: "toggleRepeat" });
        },
      });

      this.nativeTrackLabel = new TouchBarLabel({
        label: "refrain",
      });

      this.nativeLyricsLabel = new TouchBarLabel({
        label: "",
      });

      this.nativeTouchBar = new TouchBar({
        items: [
          this.nativeTrackLabel,
          new TouchBarSpacer({ size: "small" }),
          prevBtn,
          this.nativePlayBtn,
          nextBtn,
          new TouchBarSpacer({ size: "small" }),
          this.nativeLikeBtn,
          this.nativeShuffleBtn,
          this.nativeRepeatBtn,
          new TouchBarSpacer({ size: "flexible" }),
          this.nativeLyricsLabel,
        ],
      });

      this.mainWindow.setTouchBar(this.nativeTouchBar);
      if (this.latestState) {
        this.applyStateToNativeBar(this.latestState);
      } else {
        this.mainWindow.webContents.send("touchbar:request-sync");
      }
    } catch {
      this.nativeTouchBar = null;
    }
  }

  private applyStateToNativeBar(state: TouchBarStatePayload) {
    if (!this.nativeTouchBar) return;

    if (this.nativePlayBtn) {
      this.nativePlayBtn.label = state.status === "playing" ? "⏸" : "▶";
    }

    if (this.nativeLikeBtn) {
      this.nativeLikeBtn.label = state.isLiked ? "♥" : "♡";
      this.nativeLikeBtn.backgroundColor = state.isLiked
        ? LIKE_ACTIVE_BG
        : SURFACE_BTN_BG;
    }

    if (this.nativeShuffleBtn) {
      this.nativeShuffleBtn.backgroundColor = state.shuffle
        ? ACTIVE_ACCENT_BG
        : SURFACE_BTN_BG;
    }

    if (this.nativeRepeatBtn) {
      this.nativeRepeatBtn.label = state.repeat === "one" ? "↻1" : "↻";
      this.nativeRepeatBtn.backgroundColor =
        state.repeat && state.repeat !== "off"
          ? ACTIVE_ACCENT_BG
          : SURFACE_BTN_BG;
    }

    if (this.nativeTrackLabel) {
      const label = state.track
        ? state.track.artist
          ? `${state.track.title} — ${state.track.artist}`
          : state.track.title
        : "refrain";
      this.nativeTrackLabel.label = truncateTouchBarText(label, 34);
    }

    if (this.nativeLyricsLabel) {
      this.nativeLyricsLabel.label = state.activeLyricText
        ? truncateTouchBarText(state.activeLyricText, 44)
        : "";
    }
  }

  private registerIpcHandlers() {
    onTrusted(
      "touchbar:update-state",
      (_event, state: TouchBarStatePayload) => {
        this.latestState = state;
        if (supportsNativeTouchBar()) {
          this.applyStateToNativeBar(state);
        }
      },
    );

    onTrusted("touchbar:send-action", (_event, action: TouchBarAction) => {
      if (action.type === "restoreMainWindow") {
        if (this.mainWindow && !this.mainWindow.isDestroyed()) {
          if (this.mainWindow.isMinimized()) {
            this.mainWindow.restore();
          }
          this.mainWindow.show();
          this.mainWindow.focus();
        }
        return;
      }
      this.forwardAction(action);
    });

    handleTrusted("touchbar:get-initial-state", () => {
      return this.latestState;
    });
  }

  private forwardAction(action: TouchBarAction) {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send("touchbar:action", action);
    }
  }
}
