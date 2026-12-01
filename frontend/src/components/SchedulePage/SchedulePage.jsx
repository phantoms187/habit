import { UserButton } from "@clerk/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import Button from "../Button";
import DayPicker from "../DayPicker";
import { HeaderActions } from "../Header/Header.styles";
import MonthPicker from "../MonthPicker";
import ScheduleList from "../ScheduleList";
import SidebarLayout from "../SidebarLayout";
import WeekPicker from "../WeekPicker";
import MonthlyScheduleBoard from "../MonthlySchedulePage/MonthlyScheduleBoard";
import WeeklyScheduleBoard from "../WeeklySchedulePage/WeeklyScheduleBoard";
import {
  createScheduleItem,
  deleteScheduleItem,
  fetchDay,
  updateDay,
  updateScheduleItem
} from "../../api/client";
import { localIsoDate, startOfMonth, startOfWeekSunday } from "../../utils/localDate";
import AgendaScheduleBoard from "./AgendaScheduleBoard";
import ScheduleViewSwitcher, { SCHEDULE_VIEWS } from "./ScheduleViewSwitcher";
import { PeriodHeader, SchedulePane, Status } from "./SchedulePage.styles";

const emptyScheduleDay = {
  schedule_items: [],
  wake_at: "07:11",
  bed_at: "00:11"
};

const VALID_VIEWS = new Set(SCHEDULE_VIEWS.map((view) => view.id));

const SchedulePage = () => {
  const { view: viewParam } = useParams();
  const activeView = viewParam || "daily";
  const today = localIsoDate();
  const [date, setDate] = useState(today);
  const [weekStart, setWeekStart] = useState(() => startOfWeekSunday(today));
  const [monthStart, setMonthStart] = useState(() => startOfMonth(today));
  const [day, setDay] = useState(emptyScheduleDay);
  const [status, setStatus] = useState("Loading your schedule...");
  const [error, setError] = useState("");

  const loadDay = useCallback(async (nextDate) => {
    setStatus("Loading your schedule...");
    setError("");
    try {
      const payload = await fetchDay(nextDate);
      setDay({ ...emptyScheduleDay, ...payload });
      setStatus("");
    } catch (loadError) {
      setDay(emptyScheduleDay);
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    if (activeView !== "daily") return undefined;
    setDay(emptyScheduleDay);
    loadDay(date);
    return undefined;
  }, [activeView, date, loadDay]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadDay(date);
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const onToday = () => {
    const nextToday = localIsoDate();
    setDate(nextToday);
    setWeekStart(startOfWeekSunday(nextToday));
    setMonthStart(startOfMonth(nextToday));
  };

  const periodNav = useMemo(() => {
    if (activeView === "weekly" || activeView === "agenda") {
      return <WeekPicker weekStart={weekStart} onChange={setWeekStart} variant="header" />;
    }
    if (activeView === "monthly") {
      return <MonthPicker monthStart={monthStart} onChange={setMonthStart} variant="header" />;
    }
    return <DayPicker date={date} today={today} onChange={setDate} variant="header" />;
  }, [activeView, date, monthStart, today, weekStart]);

  if (!VALID_VIEWS.has(activeView)) {
    return <Navigate to="/dashboard/daily" replace />;
  }

  return (
    <SidebarLayout
      nav={<ScheduleViewSwitcher activeView={activeView} />}
      action={
        <HeaderActions>
          <Button variant="header" compact onClick={onToday}>
            Today
          </Button>
          <UserButton />
        </HeaderActions>
      }
    >
      <PeriodHeader>{periodNav}</PeriodHeader>
      {activeView === "daily" && status ? <Status>{status}</Status> : null}
      {activeView === "daily" && error ? <Status $error>{error}</Status> : null}
      <SchedulePane>
        {activeView === "daily" ? (
          <ScheduleList
            items={day.schedule_items || []}
            wakeAt={day.wake_at || ""}
            bedAt={day.bed_at || ""}
            onWakeChange={(wakeAt) => run(() => updateDay(date, { wake_at: wakeAt }))}
            onBedChange={(bedAt) => run(() => updateDay(date, { bed_at: bedAt }))}
            onAdd={(item) => run(() => createScheduleItem(date, item))}
            onUpdate={(id, item) => run(() => updateScheduleItem(id, item))}
            onDelete={(item) => run(() => deleteScheduleItem(item.id))}
          />
        ) : null}
        {activeView === "weekly" ? <WeeklyScheduleBoard weekStart={weekStart} /> : null}
        {activeView === "monthly" ? <MonthlyScheduleBoard monthStart={monthStart} /> : null}
        {activeView === "agenda" ? <AgendaScheduleBoard weekStart={weekStart} /> : null}
      </SchedulePane>
    </SidebarLayout>
  );
};

export default SchedulePage;
