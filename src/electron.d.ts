import type { RefrainElectronApi } from "../electron/preload";

declare global {
  interface Window {
    refrainElectron?: RefrainElectronApi;
  }
}

export {};
