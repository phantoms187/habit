import { useAuth } from "@clerk/react";
import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DayAgenda from "../DayAgenda";
import NoteList from "../NoteList";
import {
  createNote,
  deleteNote,
  deleteScheduleItem,
  updateScheduleItem
} from "../../api/client";
import { fetchScheduleRange } from "../../api/fetchScheduleRange";
import { getCachedScheduleRange } from "../../api/scheduleRangeCache";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { subscribeCalendarSynced } from "../../utils/calendarSyncEvents";
import { calendarEvents } from "../../utils/dailyTask";
import {
  daysOfWeekSunday,
  formatLocalIsoDate,
  localIsoDate
} from "../../utils/localDate";
import {
  LoadingOverlay,
  LoadingSpinner,
  NotesSlot,
  Status
} from "../Dashboard/Dashboard.styles";
import { WeekBoard } from "./WeeklySchedulePage.styles";

const emptyDay = {
  schedule_items: [],
  notes: []
};

const SPINNER_DELAY_MS = 3000;

/** Same title format as Daily / Android weekDayTitle (`EEE, MMM d`). */
const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const daysFromRange = (dates, payloads) =>
  dates.map((date, index) => ({
    date,
    ...emptyDay,
    ...(payloads[index] || {})
  }));

const WeeklyScheduleBoard = ({ weekStart }) => {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const [days, setDays] = useState(() =>
    daysOfWeekSunday(weekStart).map((date) => ({ date, ...emptyDay }))
  );
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");

  const openDaySchedule = (date) => {
    navigate(`/schedule/daily?date=${date}`);
  };

  const loadWeek = useCallback(
    async (anchor, { force = false } = {}) => {
      setError("");
      const dates = daysOfWeekSunday(anchor);
      const startDate = dates[0];
      const endDate = dates[dates.length - 1];

      if (!force) {
        const cached = getCachedScheduleRange(userId, startDate, endDate);
        if (cached) {
          setDays(daysFromRange(dates, cached));
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      try {
        const payloads = await fetchScheduleRange(userId, dates, { force: true });
        setDays(daysFromRange(dates, payloads));
      } catch (loadError) {
        setDays(dates.map((date) => ({ date, ...emptyDay })));
        setError(statusErrorMessage(loadError));
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    const dates = daysOfWeekSunday(weekStart);
    const cached = getCachedScheduleRange(userId, dates[0], dates[dates.length - 1]);
    if (!cached) {
      setDays(dates.map((date) => ({ date, ...emptyDay })));
    }
    loadWeek(weekStart);
  }, [weekStart, loadWeek, userId]);

  useEffect(
    () => subscribeCalendarSynced(() => loadWeek(weekStart, { force: true })),
    [weekStart, loadWeek]
  );

  useEffect(() => {
    if (!loading) {
      setShowSpinner(false);
      return undefined;
    }
    const timer = setTimeout(() => setShowSpinner(true), SPINNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [loading]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadWeek(weekStart, { force: true });
    } catch (actionError) {
      setError(statusErrorMessage(actionError));
    }
  };

  const weekNotes = days.flatMap((day) => day.notes || []);
  const today = localIsoDate();

  // Day cards stack below 720px (like Android WeekSchedule) and form columns from 720px up.
  return (
    <>
      {showSpinner ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      <WeekBoard aria-label="Weekly schedule">
        {days.map((day) => (
          <DayAgenda
            key={day.date}
            title={dayCardTitle(day.date)}
            isToday={day.date === today}
            items={calendarEvents(day.schedule_items)}
            onOpenDay={() => openDaySchedule(day.date)}
            openDayLabel={`Open schedule for ${day.date}`}
            onUpdate={(id, item) => run(() => updateScheduleItem(id, item))}
            onDelete={(item) => run(() => deleteScheduleItem(item.id))}
          />
        ))}
        <NotesSlot>
          <NoteList
            key={`notes-${weekStart}`}
            notes={weekNotes}
            onAdd={(note) => run(() => createNote(weekStart, note))}
            onDelete={(note) => run(() => deleteNote(note.id))}
          />
        </NotesSlot>
      </WeekBoard>
    </>
  );
};

WeeklyScheduleBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default WeeklyScheduleBoard;
