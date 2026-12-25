import { useAuth, useUser } from "@clerk/react";
import { useCallback, useEffect, useState } from "react";
import { fetchGoogleCalendarStatus, pullGoogleCalendar } from "../../api/client";
import { notifyCalendarSynced, subscribeCalendarSynced } from "../../utils/calendarSyncEvents";
import { hasAssociatedGoogleAccount } from "../../utils/googleAccount";
import { RefreshIconButton } from "./GoogleCalendarRefreshButton.styles";

const RefreshCircleIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d="M21 12a9 9 0 1 1-2.64-6.36"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M21 3v6h-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const GoogleCalendarRefreshButton = () => {
  const { isSignedIn } = useAuth();
  const { isLoaded, user } = useUser();
  const googleAssociated = hasAssociatedGoogleAccount(user);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reconnectUrl, setReconnectUrl] = useState(null);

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

  const onRefresh = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setBusy(true);
    try {
      const result = await pullGoogleCalendar();
      setReconnectUrl(null);
      if (!result?.skipped) {
        notifyCalendarSynced();
      }
    } catch (error) {
      if (error?.authorize_url) {
        setReconnectUrl(error.authorize_url);
      }
    } finally {
      setBusy(false);
    }
  };

  if (!connected) {
    return null;
  }

  return (
    <>
      <RefreshIconButton
        type="button"
        onClick={onRefresh}
        disabled={busy}
        $busy={busy}
        aria-label="Refresh Google Calendar"
      >
        <RefreshCircleIcon />
      </RefreshIconButton>
      {reconnectUrl ? (
        <a href={reconnectUrl}>Reconnect Google Calendar</a>
      ) : null}
    </>
  );
};

export default GoogleCalendarRefreshButton;
