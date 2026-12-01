import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import DayAgenda from "../DayAgenda";
import NoteList from "../NoteList";
import {
  createNote,
  deleteNote,
  deleteScheduleItem,
  fetchDay
} from "../../api/client";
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

const WeeklyScheduleBoard = ({ weekStart }) => {
  const [days, setDays] = useState(() =>
    daysOfWeekSunday(weekStart).map((date) => ({ date, ...emptyDay }))
  );
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");

  const loadWeek = useCallback(async (anchor) => {
    setLoading(true);
    setError("");
    const dates = daysOfWeekSunday(anchor);
    try {
      const payloads = await Promise.all(dates.map((date) => fetchDay(date)));
      setDays(
        dates.map((date, index) => ({
          date,
          ...emptyDay,
          ...payloads[index]
        }))
      );
    } catch (loadError) {
      setDays(dates.map((date) => ({ date, ...emptyDay })));
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setDays(daysOfWeekSunday(weekStart).map((date) => ({ date, ...emptyDay })));
    loadWeek(weekStart);
  }, [weekStart, loadWeek]);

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
      await loadWeek(weekStart);
    } catch (actionError) {
      setError(actionError.message);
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
