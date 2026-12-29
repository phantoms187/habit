import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchJournalEntries } from "../../api/client";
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
import { CenteredTitle } from "./JournalMonthlyBoard.styles";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
  const [entriesByDate, setEntriesByDate] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const openDayJournal = (date) => {
    navigate(`/journal/daily?date=${date}`);
  };

  const loadMonth = useCallback(async (anchor) => {
    setError("");
    const dates = daysOfMonth(anchor);
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setEntriesByDate({});
    loadMonth(monthStart);
  }, [monthStart, loadMonth]);

  const MonthShell = compactLayout ? MobileMonthShell : CalendarShell;
  const blankLoading = loading && Object.keys(entriesByDate).length === 0;

  return (
    <>
      {error ? <Status $error>{error}</Status> : null}
      {blankLoading ? null : (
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
              const title = inMonth ? entriesByDate[date]?.title || "" : "";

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
                  {inMonth ? <CenteredTitle>{title}</CenteredTitle> : null}
                </DayCell>
              );
            })}
          </MonthGrid>
        </MonthShell>
      )}
    </>
  );
};

JournalMonthlyBoard.propTypes = {
  monthStart: PropTypes.string.isRequired
};

export default JournalMonthlyBoard;
