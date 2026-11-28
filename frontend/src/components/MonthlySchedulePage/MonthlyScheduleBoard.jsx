import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useState } from "react";
import DayAgendaEntry from "../DayAgenda/DayAgendaEntry";
import {
  deleteScheduleItem,
  fetchDay
} from "../../api/client";
import {
  daysOfMonth,
  daysOfMonthGrid,
  isSameMonth,
  localIsoDate,
  parseLocalIsoDate
} from "../../utils/localDate";
import {
  LoadingOverlay,
  LoadingSpinner,
  Status
} from "../Dashboard/Dashboard.styles";
import {
  CalendarShell,
  DayCell,
  DayNumber,
  EmptyCell,
  EntryStack,
  MonthGrid,
  WeekdayLabel,
  WeekdayRow
} from "./MonthlySchedulePage.styles";

const emptyDay = {
  schedule_items: []
};

const SPINNER_DELAY_MS = 3000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const MonthlyScheduleBoard = ({ monthStart }) => {
  const today = localIsoDate();
  const gridDates = useMemo(() => daysOfMonthGrid(monthStart), [monthStart]);
  const inMonthDates = useMemo(() => daysOfMonth(monthStart), [monthStart]);

  const [daysByDate, setDaysByDate] = useState(() => ({}));
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");

  const loadMonth = useCallback(async (anchor) => {
    setLoading(true);
    setError("");
    const dates = daysOfMonth(anchor);
    try {
      const payloads = await Promise.all(dates.map((date) => fetchDay(date)));
      const next = {};
      dates.forEach((date, index) => {
        next[date] = { date, ...emptyDay, ...payloads[index] };
      });
      setDaysByDate(next);
    } catch (loadError) {
      const next = {};
      dates.forEach((date) => {
        next[date] = { date, ...emptyDay };
      });
      setDaysByDate(next);
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const next = {};
    inMonthDates.forEach((date) => {
      next[date] = { date, ...emptyDay };
    });
    setDaysByDate(next);
    loadMonth(monthStart);
  }, [monthStart, inMonthDates, loadMonth]);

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
      await loadMonth(monthStart);
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  return (
    <>
      {showSpinner ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      <CalendarShell>
        <WeekdayRow aria-hidden="true">
          {WEEKDAYS.map((label) => (
            <WeekdayLabel key={label}>{label}</WeekdayLabel>
          ))}
        </WeekdayRow>
        <MonthGrid role="grid" aria-label="Monthly schedule">
          {gridDates.map((date) => {
            const inMonth = isSameMonth(date, monthStart);
            const day = inMonth ? daysByDate[date] || { date, ...emptyDay } : null;
            const items = sortByStart(day?.schedule_items || []);
            const dayNum = parseLocalIsoDate(date).getDate();
            const isToday = date === today;

            return (
              <DayCell
                key={date}
                role="gridcell"
                aria-label={date}
                $outside={!inMonth}
              >
                <DayNumber $today={isToday && inMonth}>{dayNum}</DayNumber>
                {inMonth ? (
                  items.length === 0 ? (
                    <EmptyCell>Nothing scheduled.</EmptyCell>
                  ) : (
                    <EntryStack>
                      {items.map((item) => (
                        <DayAgendaEntry
                          key={item.id}
                          item={item}
                          onDelete={(entry) => run(() => deleteScheduleItem(entry.id))}
                        />
                      ))}
                    </EntryStack>
                  )
                ) : null}
              </DayCell>
            );
          })}
        </MonthGrid>
      </CalendarShell>
    </>
  );
};

MonthlyScheduleBoard.propTypes = {
  monthStart: PropTypes.string.isRequired
};

export default MonthlyScheduleBoard;
