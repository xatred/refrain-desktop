import React, { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";

// @ts-expect-error - act support flag in vitest browserless DOM environment
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const showSignInMock = vi.fn();

vi.mock("@/languages", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    locale: "en",
  }),
}));

vi.mock("../hooks/useYoutubeAccount", () => ({
  useYoutubeAccount: () => ({
    signedIn: false,
    account: null,
    accounts: [],
    loading: false,
  }),
}));

vi.mock("../store/youtubeSignInStore", () => ({
  useYoutubeSignInStore: (
    selector: (state: { show: typeof showSignInMock }) => unknown,
  ) => selector({ show: showSignInMock }),
}));

vi.mock("@/shared/youtube", () => ({
  signOutYoutube: vi.fn(),
}));

import YoutubeAccountCard from "./YoutubeAccountCard";

describe("YoutubeAccountCard sign-in disclaimer", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    showSignInMock.mockReset();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("shows optional disclaimer before starting sign-in flow", () => {
    act(() => {
      root.render(<YoutubeAccountCard />);
    });

    const signInBtn = Array.from(container.querySelectorAll("button")).find(
      (btn) => btn.textContent?.includes("settings.youtube.sign_in"),
    );
    expect(signInBtn).toBeTruthy();

    act(() => {
      signInBtn!.click();
    });

    expect(showSignInMock).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(
      "youtube_auth.optional_notice_title",
    );
    expect(document.body.textContent).toContain(
      "youtube_auth.optional_notice_desc",
    );

    const cancelBtn = Array.from(document.body.querySelectorAll("button")).find(
      (btn) => btn.textContent?.includes("common.cancel"),
    );
    expect(cancelBtn).toBeTruthy();

    act(() => {
      cancelBtn!.click();
    });

    expect(showSignInMock).not.toHaveBeenCalled();

    act(() => {
      signInBtn!.click();
    });

    const proceedBtn = Array.from(
      document.body.querySelectorAll("button"),
    ).find((btn) => btn.textContent?.includes("youtube_auth.continue_sign_in"));
    expect(proceedBtn).toBeTruthy();

    act(() => {
      proceedBtn!.click();
    });

    expect(showSignInMock).toHaveBeenCalledWith("manual");
  });
});
