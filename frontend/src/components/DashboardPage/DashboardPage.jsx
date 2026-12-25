import { UserButton } from "@clerk/react";
import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import Button from "../Button";
import DailyBoard from "../Dashboard/DailyBoard";
import GoogleCalendarRefreshButton from "../GoogleCalendarRefreshButton";
import { HeaderActions, HeaderTodayStack, HeaderYear } from "../Header/Header.styles";
import SidebarLayout from "../SidebarLayout";
import { periodYear, renderPeriodNav } from "../SchedulePage/periodNav";
import ScheduleViewSwitcher, { TIMEFRAME_VIEWS } from "../SchedulePage/ScheduleViewSwitcher";
import { HeaderTimeframe, SchedulePane } from "../SchedulePage/SchedulePage.styles";
import { localIsoDate, startOfMonth, startOfWeekSunday } from "../../utils/localDate";
import { ScaffoldNote, Title } from "./DashboardPage.styles";

const VALID_VIEWS = new Set(TIMEFRAME_VIEWS.map((view) => view.id));

const VIEW_LABELS = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly"
};

/**
 * Dashboard timeframe shell — same header chrome as Schedule.
 * Daily restores the main-page inputs (excited / exercise / priorities / todos / notes).
 */
const DashboardPage = () => {
  const { view: viewParam } = useParams();
  const activeView = viewParam || "daily";
  const today = localIsoDate();
  const [date, setDate] = useState(today);
  const [weekStart, setWeekStart] = useState(() => startOfWeekSunday(today));
  const [monthStart, setMonthStart] = useState(() => startOfMonth(today));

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
    [activeView, date, monthStart, today, weekStart]
  );

  if (!VALID_VIEWS.has(activeView)) {
    return <Navigate to="/dashboard/daily" replace />;
  }

  return (
    <SidebarLayout
      nav={
        <HeaderTimeframe>
          {periodNav}
          <ScheduleViewSwitcher
            activeView={activeView}
            basePath="/dashboard"
            ariaLabel="Dashboard views"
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
          <GoogleCalendarRefreshButton />
          <UserButton />
        </HeaderActions>
      }
    >
      {activeView === "daily" ? (
        <DailyBoard date={date} />
      ) : (
        <SchedulePane>
          <Title>Dashboard</Title>
          <ScaffoldNote>
            {VIEW_LABELS[activeView]} main page — scaffold for trip. to build out.
          </ScaffoldNote>
        </SchedulePane>
      )}
    </SidebarLayout>
  );
};

export default DashboardPage;
