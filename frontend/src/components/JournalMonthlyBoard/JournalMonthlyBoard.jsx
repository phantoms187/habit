import PropTypes from "prop-types";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import JournalEntryCount from "../JournalEntryCount";
import NoteList from "../NoteList";
import {
  createJournalMonthNote,
  deleteJournalMonthNote,
  fetchJournalEntries,
  fetchJournalMonthNotes
} from "../../api/client";
import { useJournalNotes } from "../../hooks/useJournalNotes";
import { groupJournalEntriesByDate } from "../../utils/journalEntries";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import {
  daysOfMonth,
  daysOfMonthGrid,
  isSameMonth,
  localIsoDate,
  parseLocalIsoDate
} from "../../utils/localDate";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";
import { Status } from "../Dashboard/Dashboard.styles";
import {
  CalendarShell,
  DayCell,
  DayNumber,
  MobileMonthShell,
  MonthGrid,
  WeekdayLabel,
  WeekdayRow
} from "../MonthlySchedulePage/MonthlySchedulePage.styles";
import { MonthNotes } from "./JournalMonthlyBoard.styles";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTH_NOTES = {
  periodKey: "month_start",
  fetchNotes: (monthStart) => fetchJournalMonthNotes(monthStart),
  createNote: (note) => createJournalMonthNote(note),
  deleteNote: (id) => deleteJournalMonthNote(id)
};

const dayOpenHandlers = (inMonth, date, openDayJournal) =>
  inMonth
    ? {
        tabIndex: 0,
        onClick: () => openDayJournal(date),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openDayJournal(date);
          }
        }
      }
    : {};

const JournalMonthlyBoard = ({ monthStart }) => {
  const navigate = useNavigate();
  const today = localIsoDate();
  const compactLayout = useIsMobileViewport();
  const gridDates = useMemo(() => daysOfMonthGrid(monthStart), [monthStart]);
  const [month, setMonth] = useState({ start: null, entriesByDate: {} });
  const [error, setError] = useState("");
  const notes = useJournalNotes(monthStart, MONTH_NOTES);

  const openDayJournal = (date) => {
    navigate(`/journal/daily?date=${date}`);
  };

  useEffect(() => {
    let cancelled = false;
    const dates = daysOfMonth(monthStart);
    setError("");
    setMonth({ start: null, entriesByDate: {} });
    fetchJournalEntries(dates[0], dates[dates.length - 1])
      .then((rows) => {
        if (!cancelled) setMonth({ start: monthStart, entriesByDate: groupJournalEntriesByDate(rows) });
      })
      .catch((loadError) => {
        if (!cancelled) setError(statusErrorMessage(loadError));
      });
    return () => {
      cancelled = true;
    };
  }, [monthStart]);

  const loaded = month.start === monthStart;
  const MonthShell = compactLayout ? MobileMonthShell : CalendarShell;

  return (
    <>
      {error || notes.error ? <Status $error>{error || notes.error}</Status> : null}
      <MonthShell>
        <WeekdayRow aria-hidden="true">
          {WEEKDAYS.map((label) => (
            <WeekdayLabel key={label}>{label}</WeekdayLabel>
          ))}
        </WeekdayRow>
        <MonthGrid role="grid" aria-label="Monthly journal">
          {gridDates.map((date) => {
            const inMonth = isSameMonth(date, monthStart);
            const dayNum = parseLocalIsoDate(date).getDate();
            const isToday = date === today;
            const count = loaded ? month.entriesByDate[date]?.length || 0 : 0;

            return (
              <DayCell
                key={date}
                role="gridcell"
                aria-label={inMonth ? `Open journal for ${date}` : date}
                aria-current={isToday && inMonth ? "date" : undefined}
                $outside={!inMonth}
                $clickable={inMonth}
                {...dayOpenHandlers(inMonth, date, openDayJournal)}
              >
                <DayNumber $today={isToday && inMonth}>{dayNum}</DayNumber>
                {inMonth ? <JournalEntryCount count={count} loaded={loaded} compact /> : null}
              </DayCell>
            );
          })}
        </MonthGrid>
      </MonthShell>
      <MonthNotes>
        <NoteList key={notes.key} {...notes.listProps} />
      </MonthNotes>
    </>
  );
};

JournalMonthlyBoard.propTypes = {
  monthStart: PropTypes.string.isRequired
};

export default JournalMonthlyBoard;
