import { describe, it, expect, beforeEach } from "vitest";
import { useDebugMenuStore } from "./debugMenuStore";

describe("debugMenuStore", () => {
  beforeEach(() => {
    useDebugMenuStore.setState({ isOpen: false });
  });

  it("opens and closes debug menu", () => {
    useDebugMenuStore.getState().openDebugMenu();
    expect(useDebugMenuStore.getState().isOpen).toBe(true);

    useDebugMenuStore.getState().closeDebugMenu();
    expect(useDebugMenuStore.getState().isOpen).toBe(false);
  });

  it("toggles debug menu state", () => {
    useDebugMenuStore.getState().toggleDebugMenu();
    expect(useDebugMenuStore.getState().isOpen).toBe(true);

    useDebugMenuStore.getState().toggleDebugMenu();
    expect(useDebugMenuStore.getState().isOpen).toBe(false);
  });
});
