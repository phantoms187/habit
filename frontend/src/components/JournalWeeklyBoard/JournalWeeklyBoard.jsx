import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../Card";
import { fetchJournalEntries } from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { daysOfWeekSunday, formatLocalIsoDate, localIsoDate } from "../../utils/localDate";
import { Status } from "../Dashboard/Dashboard.styles";
import { WeekBoard } from "../WeeklySchedulePage/WeeklySchedulePage.styles";
import { CenteredTitle } from "./JournalWeeklyBoard.styles";

const emptyEntry = { title: "", body: "" };

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const JournalWeeklyBoard = ({ weekStart }) => {
  const navigate = useNavigate();
  const today = localIsoDate();
  const [entriesByDate, setEntriesByDate] = useState({});
  const [error, setError] = useState("");

  const openDayJournal = (date) => {
    navigate(`/journal/daily?date=${date}`);
  };

  const loadWeek = useCallback(async (anchor) => {
    setError("");
    const dates = daysOfWeekSunday(anchor);
    try {
      const rows = await fetchJournalEntries(dates[0], dates[dates.length - 1]);
      const next = {};
      (rows || []).forEach((row) => {
        next[row.date] = row;
      });
      setEntriesByDate(next);
    } catch (loadError) {
      setEntriesByDate({});
      setError(statusErrorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    setEntriesByDate({});
    loadWeek(weekStart);
  }, [weekStart, loadWeek]);

  const dates = daysOfWeekSunday(weekStart);

  return (
    <>
      {error ? <Status $error>{error}</Status> : null}
      <WeekBoard aria-label="Weekly journal">
        {dates.map((date) => {
          const entry = entriesByDate[date] || emptyEntry;
          const isToday = date === today;
          return (
            <Card
              key={date}
              title={dayCardTitle(date)}
              flushHeader
              surfaceProps={{
                tabIndex: 0,
                "aria-label": `Open journal for ${date}`,
                "data-open-day": "true",
                ...(isToday ? { "aria-current": "date" } : {}),
                onClick: () => openDayJournal(date),
                onKeyDown: (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openDayJournal(date);
                  }
                }
              }}
            >
              <CenteredTitle>{entry.title}</CenteredTitle>
            </Card>
          );
        })}
      </WeekBoard>
    </>
  );
};

JournalWeeklyBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default JournalWeeklyBoard;
