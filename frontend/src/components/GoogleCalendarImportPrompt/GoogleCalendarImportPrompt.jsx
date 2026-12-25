import { useAuth, useUser } from "@clerk/react";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  decideGoogleCalendarImport,
  fetchGoogleCalendarImport,
  fetchGoogleCalendarStatus,
  pullGoogleCalendar
} from "../../api/client";
import { notifyCalendarSynced } from "../../utils/calendarSyncEvents";
import {
  GOOGLE_CALENDAR_SYNC_INTERVAL_MS,
  hasAssociatedGoogleAccount
} from "../../utils/googleAccount";
import Button from "../Button";
import {
  Actions,
  Body,
  Dialog,
  Overlay,
  Title
} from "./GoogleCalendarImportPrompt.styles";

const GoogleCalendarImportPrompt = () => {
  const { isSignedIn } = useAuth();
  const { isLoaded, user } = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const googleAssociated = hasAssociatedGoogleAccount(user);
  const [promptOpen, setPromptOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);
  const [reconnectUrl, setReconnectUrl] = useState(null);

  const refreshConnection = useCallback(async () => {
    if (!isSignedIn || !googleAssociated) {
      setConnected(false);
      setPromptOpen(false);
      return;
    }

    const status = await fetchGoogleCalendarStatus();
    const nextConnected = Boolean(status?.connected);
    setConnected(nextConnected);

    if (nextConnected) {
      setPromptOpen(false);
      return;
    }

    const promptState = await fetchGoogleCalendarImport();
    setPromptOpen(Boolean(promptState?.prompt));
  }, [googleAssociated, isSignedIn]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setPromptOpen(false);
      setConnected(false);
      return undefined;
    }

    if (!googleAssociated) {
      setPromptOpen(false);
      setConnected(false);
      return undefined;
    }

    let cancelled = false;
    refreshConnection().catch(() => {
      if (!cancelled) {
        setPromptOpen(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [googleAssociated, isLoaded, isSignedIn, refreshConnection]);

  useEffect(() => {
    const result = searchParams.get("calendar_import");
    if (!result) return undefined;

    const next = new URLSearchParams(searchParams);
    next.delete("calendar_import");
    setSearchParams(next, { replace: true });

    if (result === "connected" && googleAssociated) {
      pullGoogleCalendar()
        .then(() => {
          setReconnectUrl(null);
          notifyCalendarSynced();
          return refreshConnection();
        })
        .catch((error) => {
          if (error?.authorize_url) {
            setReconnectUrl(error.authorize_url);
          }
        });
    }

    return undefined;
  }, [googleAssociated, refreshConnection, searchParams, setSearchParams]);

  useEffect(() => {
    if (!isSignedIn || !googleAssociated || !connected) {
      return undefined;
    }

    const tick = () => {
      pullGoogleCalendar()
        .then((result) => {
          setReconnectUrl(null);
          if (!result?.skipped) {
            notifyCalendarSynced();
          }
        })
        .catch((error) => {
          if (error?.authorize_url) {
            setReconnectUrl(error.authorize_url);
          }
        });
    };

    tick();
    const timer = window.setInterval(tick, GOOGLE_CALENDAR_SYNC_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [connected, googleAssociated, isSignedIn]);

  const onAccept = async () => {
    setBusy(true);
    try {
      const result = await decideGoogleCalendarImport(true);
      setPromptOpen(false);
      if (result?.authorize_url) {
        window.location.assign(result.authorize_url);
      }
    } catch {
      setPromptOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const onDecline = async () => {
    setBusy(true);
    try {
      await decideGoogleCalendarImport(false);
    } catch {
      // First-time decision is best-effort; never reopen for email-only users.
    } finally {
      setPromptOpen(false);
      setBusy(false);
    }
  };

  if (!promptOpen) {
    return reconnectUrl ? (
      <a href={reconnectUrl}>Reconnect Google Calendar</a>
    ) : null;
  }

  return (
    <Overlay>
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="google-calendar-import-title"
      >
        <Title id="google-calendar-import-title">Import Google Calendar?</Title>
        <Body>
          A Google account is associated with this Habit account. Import and sync
          your Google Calendar so Habit can keep schedule events up to date.
        </Body>
        <Actions>
          <Button variant="ghost" onClick={onDecline} disabled={busy}>
            Not now
          </Button>
          <Button onClick={onAccept} disabled={busy}>
            Import and sync
          </Button>
        </Actions>
      </Dialog>
    </Overlay>
  );
};

export default GoogleCalendarImportPrompt;
