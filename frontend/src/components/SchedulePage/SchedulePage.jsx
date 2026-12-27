import { UserButton } from "@clerk/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import Button from "../Button";
import DayAgenda from "../DayAgenda";
import { HeaderActions, HeaderTodayStack, HeaderYear } from "../Header/Header.styles";
import { ReusableEventsPanel } from "../ReusableEvents";
import SidebarLayout from "../SidebarLayout";
import MonthlyScheduleBoard from "../MonthlySchedulePage/MonthlyScheduleBoard";
import WeeklyScheduleBoard from "../WeeklySchedulePage/WeeklyScheduleBoard";
import {
  createScheduleItem,
  deleteScheduleItem,
  fetchDay,
  updateScheduleItem
} from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { subscribeCalendarSynced } from "../../utils/calendarSyncEvents";
import {
  formatLocalIsoDate,
  isLocalIsoDate,
  localIsoDate,
  startOfMonth,
  startOfWeekSunday
} from "../../utils/localDate";
import { periodYear, renderPeriodNav } from "./periodNav";
import ScheduleViewSwitcher, { TIMEFRAME_VIEWS } from "./ScheduleViewSwitcher";
import { DailyScheduleGrid, HeaderTimeframe, SchedulePane, Status } from "./SchedulePage.styles";

const emptyScheduleDay = {
  schedule_items: []
};

/** Same title format as one day on Weekly (`EEE, MMM d`). */
const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const VALID_VIEWS = new Set(TIMEFRAME_VIEWS.map((view) => view.id));

const SchedulePage = () => {
  const { view: viewParam } = useParams();
  const activeView = viewParam || "daily";
  const today = localIsoDate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dateParam = searchParams.get("date");
  const dateFromQuery = isLocalIsoDate(dateParam) ? dateParam : null;
  const [date, setDateState] = useState(() => dateFromQuery || today);
  const [weekStart, setWeekStart] = useState(() => startOfWeekSunday(dateFromQuery || today));
  const [monthStart, setMonthStart] = useState(() => startOfMonth(dateFromQuery || today));
  const [day, setDay] = useState(emptyScheduleDay);
  const [status, setStatus] = useState("Loading your schedule...");
  const [error, setError] = useState("");

  const setDate = useCallback(
    (nextDate) => {
      setDateState(nextDate);
      if (!isLocalIsoDate(nextDate) || nextDate === today) {
        setSearchParams({}, { replace: true });
        return;
      }
      setSearchParams({ date: nextDate }, { replace: true });
    },
    [setSearchParams, today]
  );

  useEffect(() => {
    if (!dateFromQuery || dateFromQuery === date) return undefined;
    setDateState(dateFromQuery);
    return undefined;
  }, [date, dateFromQuery]);

  const loadDay = useCallback(async (nextDate) => {
    setStatus("Loading your schedule...");
    setError("");
    try {
      const payload = await fetchDay(nextDate);
      setDay({ ...emptyScheduleDay, ...payload });
      setStatus("");
    } catch (loadError) {
      setDay(emptyScheduleDay);
      setError(statusErrorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    if (activeView !== "daily") return undefined;
    setDay(emptyScheduleDay);
    loadDay(date);
    return undefined;
  }, [activeView, date, loadDay]);

  useEffect(() => {
    if (activeView !== "daily") return undefined;
    return subscribeCalendarSynced(() => loadDay(date));
  }, [activeView, date, loadDay]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadDay(date);
    } catch (actionError) {
      setError(statusErrorMessage(actionError));
    }
  };

  const onToday = () => {
    const nextToday = localIsoDate();
    setDate(nextToday);
    setWeekStart(startOfWeekSunday(nextToday));
    setMonthStart(startOfMonth(nextToday));
  };

  const periodNav = useMemo(
    () =>
      renderPeriodNav({
        activeView,
        date,
        today,
        weekStart,
        monthStart,
        setDate,
        setWeekStart,
        setMonthStart
      }),
    [activeView, date, monthStart, setDate, today, weekStart]
  );

  if (!VALID_VIEWS.has(activeView)) {
    return <Navigate to="/schedule/daily" replace />;
  }

  return (
    <SidebarLayout
      nav={
        <HeaderTimeframe>
          {periodNav}
          <ScheduleViewSwitcher
            activeView={activeView}
            basePath="/schedule"
            ariaLabel="Schedule views"
          />
        </HeaderTimeframe>
      }
      action={
        <HeaderActions>
          <HeaderTodayStack>
            <Button variant="header" compact onClick={onToday}>
              Today
            </Button>
            <HeaderYear aria-hidden="true">
              {periodYear(activeView, date, weekStart, monthStart)}
            </HeaderYear>
          </HeaderTodayStack>
          <UserButton />
        </HeaderActions>
      }
    >
      {activeView === "daily" && status ? <Status>{status}</Status> : null}
      {activeView === "daily" && error ? <Status $error>{error}</Status> : null}
      <SchedulePane>
        {activeView === "daily" ? (
          <DailyScheduleGrid>
            <DayAgenda
              key={date}
              title={dayCardTitle(date)}
              items={day.schedule_items || []}
              onAdd={(item) => run(() => createScheduleItem(date, item))}
              onUpdate={(id, item) => run(() => updateScheduleItem(id, item))}
              onDelete={(item) => run(() => deleteScheduleItem(item.id))}
            />
            <ReusableEventsPanel
              dayLabel={dayCardTitle(date)}
              onSchedule={async (item) => {
                await createScheduleItem(date, item);
                await loadDay(date);
              }}
            />
          </DailyScheduleGrid>
        ) : null}
        {activeView === "weekly" ? <WeeklyScheduleBoard weekStart={weekStart} /> : null}
        {activeView === "monthly" ? <MonthlyScheduleBoard monthStart={monthStart} /> : null}
      </SchedulePane>
    </SidebarLayout>
  );
};

export default SchedulePage;
