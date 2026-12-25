import { useAuth } from "@clerk/react";
import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DayAgendaEntry from "../DayAgenda/DayAgendaEntry";
import { deleteScheduleItem } from "../../api/client";
import { fetchScheduleRange } from "../../api/fetchScheduleRange";
import { getCachedScheduleRange } from "../../api/scheduleRangeCache";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { subscribeCalendarSynced } from "../../utils/calendarSyncEvents";
import {
  daysOfMonth,
  daysOfMonthGrid,
  formatLocalIsoDate,
  isSameMonth,
  localIsoDate,
  parseLocalIsoDate
} from "../../utils/localDate";
import {
  LoadingOverlay,
  LoadingSpinner,
  Status
} from "../Dashboard/Dashboard.styles";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";
import MonthlyCompactEntry from "./MonthlyCompactEntry";
import {
  CalendarShell,
  DayCell,
  DayNumber,
  EmptyCell,
  EntryStack,
  MobileDayCard,
  MobileDayHeading,
  MobileDayList,
  MobileMonthShell,
  MobileWeekday,
  MonthGrid,
  WeekdayLabel,
  WeekdayRow
} from "./MonthlySchedulePage.styles";

const emptyDay = {
  schedule_items: []
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const daysByDateFromRange = (payloads) => {
  const next = {};
  payloads.forEach((payload) => {
    next[payload.date] = { ...emptyDay, ...payload };
  });
  return next;
};

const dayOpenHandlers = (inMonth, date, openDaySchedule) =>
  inMonth
    ? {
        tabIndex: 0,
        onClick: () => openDaySchedule(date),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openDaySchedule(date);
          }
        }
      }
    : {};

const MonthlyScheduleBoard = ({ monthStart }) => {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const today = localIsoDate();
  const compactLayout = useIsMobileViewport();
  const gridDates = useMemo(() => daysOfMonthGrid(monthStart), [monthStart]);
  const monthDates = useMemo(() => daysOfMonth(monthStart), [monthStart]);

  const [daysByDate, setDaysByDate] = useState(() => ({}));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const openDaySchedule = (date) => {
    navigate(`/schedule/daily?date=${date}`);
  };

  const loadMonth = useCallback(
    async (anchor, { force = false } = {}) => {
      setError("");
      const dates = daysOfMonth(anchor);
      const startDate = dates[0];
      const endDate = dates[dates.length - 1];

      if (!force) {
        const cached = getCachedScheduleRange(userId, startDate, endDate);
        if (cached) {
          setDaysByDate(daysByDateFromRange(cached));
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      try {
        const payloads = await fetchScheduleRange(userId, dates, { force: true });
        setDaysByDate(daysByDateFromRange(payloads));
      } catch (loadError) {
        const next = {};
        dates.forEach((date) => {
          next[date] = { date, ...emptyDay };
        });
        setDaysByDate(next);
        setError(statusErrorMessage(loadError));
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    const dates = daysOfMonth(monthStart);
    const cached = getCachedScheduleRange(userId, dates[0], dates[dates.length - 1]);
    // Clear prior month so we never paint an empty/"Nothing scheduled" grid
    // before every in-month day has finished loading — skip when cache can hydrate.
    if (!cached) {
      setDaysByDate({});
    }
    loadMonth(monthStart);
  }, [monthStart, loadMonth, userId]);

  useEffect(
    () => subscribeCalendarSynced(() => loadMonth(monthStart, { force: true })),
    [monthStart, loadMonth]
  );

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadMonth(monthStart, { force: true });
    } catch (actionError) {
      setError(statusErrorMessage(actionError));
    }
  };

  // Blank until the first full month payload is in place (initial load / month change).
  // Soft refresh after delete keeps the previous grid under the spinner.
  const blankLoading = loading && Object.keys(daysByDate).length === 0;

  const renderDesktopGrid = () => (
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
              aria-label={inMonth ? `Open schedule for ${date}` : date}
              $outside={!inMonth}
              $clickable={inMonth}
              {...dayOpenHandlers(inMonth, date, openDaySchedule)}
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
                        expandOnClick={false}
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
  );

  const renderMobileList = () => (
    <MobileMonthShell>
      <MobileDayList role="list" aria-label="Monthly schedule">
        {monthDates.map((date) => {
          const day = daysByDate[date] || { date, ...emptyDay };
          const items = sortByStart(day.schedule_items || []);
          const dayNum = parseLocalIsoDate(date).getDate();
          const isToday = date === today;
          const weekday = formatLocalIsoDate(date, { weekday: "short" });
          const heading = formatLocalIsoDate(date, {
            weekday: "short",
            month: "short",
            day: "numeric"
          });

          return (
            <MobileDayCard
              key={date}
              role="listitem"
              aria-label={`Open schedule for ${date}`}
              {...dayOpenHandlers(true, date, openDaySchedule)}
            >
              <MobileDayHeading>
                <MobileWeekday>{weekday}</MobileWeekday>
                <DayNumber $today={isToday} aria-label={heading}>
                  {dayNum}
                </DayNumber>
              </MobileDayHeading>
              {items.length === 0 ? (
                <EmptyCell>Nothing scheduled.</EmptyCell>
              ) : (
                <EntryStack>
                  {items.map((item) => (
                    <MonthlyCompactEntry key={item.id} item={item} />
                  ))}
                </EntryStack>
              )}
            </MobileDayCard>
          );
        })}
      </MobileDayList>
    </MobileMonthShell>
  );

  return (
    <>
      {loading ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      {blankLoading ? null : compactLayout ? renderMobileList() : renderDesktopGrid()}
    </>
  );
};

MonthlyScheduleBoard.propTypes = {
  monthStart: PropTypes.string.isRequired
};

export default MonthlyScheduleBoard;
