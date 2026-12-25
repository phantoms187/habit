import { useEffect, useState } from "react";
import { MOBILE_NAV_MAX } from "../SidebarLayout/MobileBottomNav.styles";

const QUERY = `(max-width: ${MOBILE_NAV_MAX})`;

const readMatch = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(QUERY).matches;

/** True on the same small-screen cutoff as the app bottom nav (900px). */
const useCompactMonthlyLayout = () => {
  const [compact, setCompact] = useState(readMatch);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;

    const media = window.matchMedia(QUERY);
    const onChange = () => setCompact(media.matches);
    onChange();

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }

    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  return compact;
};

export default useCompactMonthlyLayout;
