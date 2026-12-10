import { useAuth } from "@clerk/react";
import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import DayAgenda from "../DayAgenda";
import NoteList from "../NoteList";
import {
  createNote,
  deleteNote,
  deleteScheduleItem
} from "../../api/client";
import { fetchScheduleRange } from "../../api/fetchScheduleRange";
import { getCachedScheduleRange } from "../../api/scheduleRangeCache";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import {
  daysOfWeekSunday,
  formatLocalIsoDate
} from "../../utils/localDate";
import {
  Board,
  CardRow,
  LoadingOverlay,
  LoadingSpinner,
  NotesSlot,
  Status
} from "../Dashboard/Dashboard.styles";
import { DaySlot } from "./WeeklySchedulePage.styles";

const emptyDay = {
  schedule_items: [],
  notes: []
};

const SPINNER_DELAY_MS = 3000;

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const daysFromRange = (dates, payloads) =>
  dates.map((date, index) => ({
    date,
    ...emptyDay,
    ...(payloads[index] || {})
  }));

const WeeklyScheduleBoard = ({ weekStart }) => {
  const { userId } = useAuth();
  const [days, setDays] = useState(() =>
    daysOfWeekSunday(weekStart).map((date) => ({ date, ...emptyDay }))
  );
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");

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
  const pairs = [
    [days[0], days[1]],
    [days[2], days[3]],
    [days[4], days[5]]
  ];
  const saturday = days[6];

  return (
    <>
      {showSpinner ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      <Board>
        {pairs.map(([left, right]) => (
          <CardRow key={`${left.date}-${right.date}`}>
            <DaySlot>
              <DayAgenda
                title={dayCardTitle(left.date)}
                items={left.schedule_items || []}
                wakeAt={left.wake_at || ""}
                bedAt={left.bed_at || ""}
                onDelete={(item) => run(() => deleteScheduleItem(item.id))}
              />
            </DaySlot>
            <DaySlot>
              <DayAgenda
                title={dayCardTitle(right.date)}
                items={right.schedule_items || []}
                wakeAt={right.wake_at || ""}
                bedAt={right.bed_at || ""}
                onDelete={(item) => run(() => deleteScheduleItem(item.id))}
              />
            </DaySlot>
          </CardRow>
        ))}
        <CardRow>
          <DaySlot>
            <DayAgenda
              title={dayCardTitle(saturday.date)}
              items={saturday.schedule_items || []}
              wakeAt={saturday.wake_at || ""}
              bedAt={saturday.bed_at || ""}
              onDelete={(item) => run(() => deleteScheduleItem(item.id))}
            />
          </DaySlot>
        </CardRow>
        <NotesSlot>
          <NoteList
            key={`notes-${weekStart}`}
            notes={weekNotes}
            onAdd={(note) => run(() => createNote(weekStart, note))}
            onDelete={(note) => run(() => deleteNote(note.id))}
          />
        </NotesSlot>
      </Board>
    </>
  );
};

WeeklyScheduleBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default WeeklyScheduleBoard;
