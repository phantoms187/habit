import { useAuth } from "@clerk/react";
import { useEffect } from "react";
import { pullGoogleCalendar } from "../../api/client";
import { GOOGLE_CALENDAR_SYNC_INTERVAL_MS } from "../../utils/calendarSyncEvents";

/** Pull Calendar for a signed-in session on load and every 5 minutes. */
const GoogleCalendarAutoSync = () => {
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (!isSignedIn) {
      return undefined;
    }

    const tick = () => {
      pullGoogleCalendar().catch(() => undefined);
    };

    tick();
    const timer = window.setInterval(tick, GOOGLE_CALENDAR_SYNC_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isSignedIn]);

  return null;
};

export default GoogleCalendarAutoSync;
