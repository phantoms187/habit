import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../Card";
import JournalEntryCount from "../JournalEntryCount";
import NoteList from "../NoteList";
import {
  createJournalNote,
  deleteJournalNote,
  fetchJournalEntries,
  fetchJournalNotes
} from "../../api/client";
import { useJournalNotes } from "../../hooks/useJournalNotes";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { groupJournalEntriesByDate } from "../../utils/journalEntries";
import { daysOfWeekSunday, formatLocalIsoDate, localIsoDate } from "../../utils/localDate";
import { NotesSlot, Status } from "../Dashboard/Dashboard.styles";
import { WeekBoard } from "../WeeklySchedulePage/WeeklySchedulePage.styles";

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const WEEK_NOTES = {
  periodKey: "week_start",
  fetchNotes: (weekStart) => fetchJournalNotes(weekStart),
  createNote: (note) => createJournalNote(note),
  deleteNote: (id) => deleteJournalNote(id)
};

const JournalWeeklyBoard = ({ weekStart }) => {
  const navigate = useNavigate();
  const today = localIsoDate();
  const [week, setWeek] = useState({ start: null, entriesByDate: {} });
  const [error, setError] = useState("");
  const notes = useJournalNotes(weekStart, WEEK_NOTES);

  const openDayJournal = (date) => {
    navigate(`/journal/daily?date=${date}`);
  };

  useEffect(() => {
    let cancelled = false;
    setError("");
    setWeek({ start: null, entriesByDate: {} });
    const dates = daysOfWeekSunday(weekStart);
    fetchJournalEntries(dates[0], dates[dates.length - 1])
      .then((rows) => {
        if (!cancelled) setWeek({ start: weekStart, entriesByDate: groupJournalEntriesByDate(rows) });
      })
      .catch((loadError) => {
        if (!cancelled) setError(statusErrorMessage(loadError));
      });
    return () => {
      cancelled = true;
    };
  }, [weekStart]);

  const loaded = week.start === weekStart;

  const dates = daysOfWeekSunday(weekStart);

  return (
    <>
      {error || notes.error ? <Status $error>{error || notes.error}</Status> : null}
      <WeekBoard aria-label="Weekly journal">
        {dates.map((date) => (
          <Card
            key={date}
            title={dayCardTitle(date)}
            flushHeader
            surfaceProps={{
              tabIndex: 0,
              "aria-label": `Open journal for ${date}`,
              "data-open-day": "true",
              ...(date === today ? { "aria-current": "date" } : {}),
              onClick: () => openDayJournal(date),
              onKeyDown: (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openDayJournal(date);
                }
              }
            }}
          >
            <JournalEntryCount
              count={loaded ? week.entriesByDate[date]?.length || 0 : 0}
              loaded={loaded}
            />
          </Card>
        ))}
        <NotesSlot>
          <NoteList key={notes.key} {...notes.listProps} />
        </NotesSlot>
      </WeekBoard>
    </>
  );
};

JournalWeeklyBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default JournalWeeklyBoard;
