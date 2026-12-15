import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import DayAgenda from "../DayAgenda";
import { deleteScheduleItem, fetchDay } from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { daysOfWeekSunday, formatLocalIsoDate } from "../../utils/localDate";
import {
  LoadingOverlay,
  LoadingSpinner,
  Status
} from "../Dashboard/Dashboard.styles";
import { AgendaStack } from "./SchedulePage.styles";

const emptyDay = {
  schedule_items: []
};

const SPINNER_DELAY_MS = 3000;

const dayTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

/**
 * Flat chronological week list — placeholder fourth Schedule view ("Agenda").
 * Open question: keep week-scoped Agenda vs year/list alternatives.
 */
const AgendaScheduleBoard = ({ weekStart }) => {
  const [days, setDays] = useState(() =>
    daysOfWeekSunday(weekStart).map((date) => ({ date, ...emptyDay }))
  );
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");

  const loadWeek = useCallback(async (anchor) => {
    setLoading(true);
    setError("");
    const dates = daysOfWeekSunday(anchor);
    try {
      const payloads = await Promise.all(dates.map((date) => fetchDay(date)));
      setDays(
        dates.map((date, index) => ({
          date,
          ...emptyDay,
          ...payloads[index]
        }))
      );
    } catch (loadError) {
      setDays(dates.map((date) => ({ date, ...emptyDay })));
      setError(statusErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setDays(daysOfWeekSunday(weekStart).map((date) => ({ date, ...emptyDay })));
    loadWeek(weekStart);
  }, [weekStart, loadWeek]);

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
      await loadWeek(weekStart);
    } catch (actionError) {
      setError(statusErrorMessage(actionError));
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
      <AgendaStack aria-label="Agenda schedule">
        {days.map((day) => (
          <DayAgenda
            key={day.date}
            title={dayTitle(day.date)}
            items={day.schedule_items || []}
            wakeAt={day.wake_at || ""}
            bedAt={day.bed_at || ""}
            onDelete={(item) => run(() => deleteScheduleItem(item.id))}
          />
        ))}
      </AgendaStack>
    </>
  );
};

AgendaScheduleBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default AgendaScheduleBoard;
