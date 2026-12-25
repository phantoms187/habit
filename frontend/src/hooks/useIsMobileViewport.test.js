import { act, renderHook } from "@testing-library/react";
import { MOBILE_VIEWPORT_MAX_PX, useIsMobileViewport } from "./useIsMobileViewport";

const installMatchMedia = (matches) => {
  const listeners = new Set();
  const media = {
    matches,
    media: `(max-width: ${MOBILE_VIEWPORT_MAX_PX}px)`,
    addEventListener: (_event, handler) => listeners.add(handler),
    removeEventListener: (_event, handler) => listeners.delete(handler)
  };
  window.matchMedia = jest.fn(() => media);
  return {
    setMatches(next) {
      media.matches = next;
      listeners.forEach((handler) => handler());
    }
  };
};

describe("useIsMobileViewport", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("is false when matchMedia is missing", () => {
    window.matchMedia = undefined;
    const { result } = renderHook(() => useIsMobileViewport());
    expect(result.current).toBe(false);
  });

  it("tracks the 900px mobile cutoff", () => {
    const media = installMatchMedia(true);
    const { result } = renderHook(() => useIsMobileViewport());
    expect(window.matchMedia).toHaveBeenCalledWith(`(max-width: ${MOBILE_VIEWPORT_MAX_PX}px)`);
    expect(result.current).toBe(true);

    act(() => {
      media.setMatches(false);
    });
    expect(result.current).toBe(false);
  });
});
