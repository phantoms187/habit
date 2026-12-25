import { useAuth, useUser } from "@clerk/react";
import { useCallback, useEffect, useState } from "react";
import { fetchGoogleCalendarStatus, pullGoogleCalendar } from "../../api/client";
import { notifyCalendarSynced, subscribeCalendarSynced } from "../../utils/calendarSyncEvents";
import { hasAssociatedGoogleAccount } from "../../utils/googleAccount";
import Button from "../Button";

const GoogleCalendarRefreshButton = () => {
  const { isSignedIn } = useAuth();
  const { isLoaded, user } = useUser();
  const googleAssociated = hasAssociatedGoogleAccount(user);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);

  const refreshStatus = useCallback(async () => {
    if (!isSignedIn || !googleAssociated) {
      setConnected(false);
      return;
    }

    const status = await fetchGoogleCalendarStatus();
    setConnected(Boolean(status?.connected));
  }, [googleAssociated, isSignedIn]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !googleAssociated) {
      setConnected(false);
      return undefined;
    }

    let cancelled = false;
    refreshStatus().catch(() => {
      if (!cancelled) {
        setConnected(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [googleAssociated, isLoaded, isSignedIn, refreshStatus]);

  useEffect(() => subscribeCalendarSynced(() => {
    refreshStatus().catch(() => undefined);
  }), [refreshStatus]);

  const onRefresh = async () => {
    setBusy(true);
    try {
      const result = await pullGoogleCalendar();
      if (!result?.skipped) {
        notifyCalendarSynced();
      }
    } catch {
      // Keep the current board; the next automatic pull can retry.
    } finally {
      setBusy(false);
    }
  };

  if (!connected) {
    return null;
  }

  return (
    <Button
      variant="header"
      compact
      onClick={onRefresh}
      disabled={busy}
      aria-label="Refresh Google Calendar"
    >
      {busy ? "Refreshing…" : "Refresh calendar"}
    </Button>
  );
};

export default GoogleCalendarRefreshButton;
