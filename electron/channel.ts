import path from "node:path";
import type { App } from "electron";

declare const __APP_CHANNEL__: string | undefined;

export const IS_STAGING =
  (typeof __APP_CHANNEL__ !== "undefined"
    ? __APP_CHANNEL__
    : process.env.APP_CHANNEL) === "staging";

export function useChannelData(app: App): void {
  const appData = app.getPath("appData");
  if (IS_STAGING) {
    app.setPath("userData", path.join(appData, "refrain Staging"));
    return;
  }

  // App permanently runs on clean, native refrain directory
  app.setPath("userData", path.join(appData, "refrain"));
}
