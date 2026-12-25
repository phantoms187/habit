import { useEffect, useState } from "react";

/** Same 900px cutoff as the app's mobile navigation. */
export const MOBILE_VIEWPORT_MAX_PX = 900;

const query = `(max-width: ${MOBILE_VIEWPORT_MAX_PX}px)`;

const readMatch = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(query).matches;
};

export const useIsMobileViewport = () => {
  const [matches, setMatches] = useState(readMatch);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  return matches;
};
