import { act, renderHook } from "@testing-library/react";
import useCompactMonthlyLayout from "./useCompactMonthlyLayout";

const mockMatchMedia = (initialMatches) => {
  const listeners = new Set();
  const media = {
    matches: initialMatches,
    media: "",
    addEventListener: (_event, listener) => listeners.add(listener),
    removeEventListener: (_event, listener) => listeners.delete(listener),
    addListener: (listener) => listeners.add(listener),
    removeListener: (listener) => listeners.delete(listener),
    dispatchEvent: jest.fn()
  };
  window.matchMedia = jest.fn().mockImplementation((query) => {
    media.media = query;
    return media;
  });
  return {
    setMatches(next) {
      media.matches = next;
      listeners.forEach((listener) => listener());
    }
  };
};

describe("useCompactMonthlyLayout", () => {
  it("is false when the viewport is wider than the mobile nav cutoff", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useCompactMonthlyLayout());
    expect(result.current).toBe(false);
  });

  it("is true at the 900px mobile cutoff", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useCompactMonthlyLayout());
    expect(result.current).toBe(true);
    expect(window.matchMedia).toHaveBeenCalledWith("(max-width: 900px)");
  });

  it("updates when the viewport crosses the cutoff", () => {
    const media = mockMatchMedia(false);
    const { result } = renderHook(() => useCompactMonthlyLayout());
    expect(result.current).toBe(false);

    act(() => {
      media.setMatches(true);
    });
    expect(result.current).toBe(true);
  });
});
