import DayPicker from "../DayPicker";
import MonthPicker from "../MonthPicker";
import WeekPicker from "../WeekPicker";
import { endOfWeekSaturday, parseLocalIsoDate } from "../../utils/localDate";

/**
 * Year shown above the header date on desktop and beside the logo on smaller screens.
 * Daily → selected day; weekly → Saturday of the week; monthly → month start.
 */
export const periodYear = (activeView, date, weekStart, monthStart) => {
  if (activeView === "weekly") {
    return parseLocalIsoDate(endOfWeekSaturday(weekStart)).getFullYear();
  }
  if (activeView === "monthly") {
    return parseLocalIsoDate(monthStart).getFullYear();
  }
  return parseLocalIsoDate(date).getFullYear();
};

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
  if (activeView === "weekly") {
    return <WeekPicker weekStart={weekStart} onChange={setWeekStart} variant="header" />;
  }
  if (activeView === "monthly") {
    return <MonthPicker monthStart={monthStart} onChange={setMonthStart} variant="header" />;
  }
  return <DayPicker date={date} today={today} onChange={setDate} variant="header" />;
};
