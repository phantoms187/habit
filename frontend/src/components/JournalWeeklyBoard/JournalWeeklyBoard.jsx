import PropTypes from "prop-types";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { groupJournalEntriesByDate } from "../../utils/journalEntries";
import { daysOfWeekSunday, formatLocalIsoDate, localIsoDate } from "../../utils/localDate";
import { NotesSlot, Status } from "../Dashboard/Dashboard.styles";
import { JournalWeekBoard } from "./JournalWeeklyBoard.styles";

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const JournalWeeklyBoard = ({ weekStart }) => {
  const navigate = useNavigate();
  const today = localIsoDate();
  const [week, setWeek] = useState({ start: null, entriesByDate: {} });
  const [notes, setNotes] = useState({ start: null, items: [] });
  const [error, setError] = useState("");
  const [notesError, setNotesError] = useState("");
  const activeWeek = useRef(weekStart);

  const openDayJournal = (date) => {
    navigate(`/journal/daily?date=${date}`);
  };

  const loadNotes = useCallback(async (anchor) => {
    try {
      const rows = await fetchJournalNotes(anchor);
      if (activeWeek.current === anchor) setNotes({ start: anchor, items: rows || [] });
    } catch (loadError) {
      if (activeWeek.current === anchor) setNotesError(statusErrorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    activeWeek.current = weekStart;
    setError("");
    setNotesError("");
    const dates = daysOfWeekSunday(weekStart);
    fetchJournalEntries(dates[0], dates[dates.length - 1])
      .then((rows) => {
        if (!cancelled) setWeek({ start: weekStart, entriesByDate: groupJournalEntriesByDate(rows) });
      })
      .catch((loadError) => {
        if (!cancelled) setError(statusErrorMessage(loadError));
      });
    loadNotes(weekStart);
    return () => {
      cancelled = true;
      activeWeek.current = null;
    };
  }, [weekStart, loadNotes]);

  const runNoteAction = async (action) => {
    setNotesError("");
    try {
      await action();
      await loadNotes(weekStart);
    } catch (actionError) {
      if (activeWeek.current === weekStart) setNotesError(statusErrorMessage(actionError));
    }
  };

  const loaded = week.start === weekStart;
  const dates = daysOfWeekSunday(weekStart);

  return (
    <>
      {error || notesError ? <Status $error>{error || notesError}</Status> : null}
      <JournalWeekBoard aria-label="Weekly journal">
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
          <NoteList
            key={`journal-notes-${weekStart}`}
            notes={notes.start === weekStart ? notes.items : []}
            onAdd={(note) =>
              runNoteAction(() => createJournalNote({ week_start: weekStart, ...note }))
            }
            onDelete={(note) => runNoteAction(() => deleteJournalNote(note.id))}
          />
        </NotesSlot>
      </JournalWeekBoard>
    </>
  );
};

JournalWeeklyBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default JournalWeeklyBoard;
