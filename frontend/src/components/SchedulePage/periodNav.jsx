import DayPicker from "../DayPicker";
import MonthPicker from "../MonthPicker";
import WeekPicker from "../WeekPicker";

/** Prev / date / next control for the active timeframe view. */
export const renderPeriodNav = ({
  activeView,
  date,
  today,
  weekStart,
  monthStart,
  setDate,
  setWeekStart,
  setMonthStart
}) => {
  if (activeView === "weekly" || activeView === "agenda") {
    return <WeekPicker weekStart={weekStart} onChange={setWeekStart} variant="header" />;
  }
  if (activeView === "monthly") {
    return <MonthPicker monthStart={monthStart} onChange={setMonthStart} variant="header" />;
  }
  return <DayPicker date={date} today={today} onChange={setDate} variant="header" />;
};
