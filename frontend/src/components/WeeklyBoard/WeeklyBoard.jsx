import PropTypes from "prop-types";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createWeekReviewItem, deleteWeekReviewItem, fetchWeek } from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { endOfWeekSaturday, formatLocalIsoDate, shiftWeekSunday } from "../../utils/localDate";
import { LoadingOverlay, LoadingSpinner, Status } from "../Dashboard/Dashboard.styles";
import EntryList from "../EntryList/EntryList";
import WeekPlanColumns from "../WeekPlanColumns";
import {
  Heading,
  HeadingRow,
  Range,
  ReviewGrid,
  Section,
  Slot,
  WeeklyBoardGrid
} from "./WeeklyBoard.styles";

const itemShape = PropTypes.shape({
  id: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired
});

const shortDate = (isoDate) => formatLocalIsoDate(isoDate, { month: "short", day: "numeric" });

/** Review-of-last-week section shown at the top of the weekly dashboard. */
export const LastWeekReview = ({ weekStart, bigWins, improvements, onAdd, onDelete }) => {
  const headingId = useId();
  const previousStart = shiftWeekSunday(weekStart, -1);

  return (
    <Section aria-labelledby={headingId}>
      <HeadingRow>
        <Heading id={headingId}>Review of last week</Heading>
        <Range>
          {shortDate(previousStart)} – {shortDate(endOfWeekSaturday(previousStart))}
        </Range>
      </HeadingRow>
      <ReviewGrid>
        <Slot>
          <EntryList
            key={`big-win-${weekStart}`}
            id="big-win"
            title="Big wins"
            empty="No big wins yet."
            fieldLabel="Big win from last week"
            addLabel="Add Win"
            placeholder="What went well?"
            items={bigWins}
            onAdd={(title) => onAdd("big_win", title)}
            onDelete={onDelete}
            showAdd
          />
        </Slot>
        <Slot>
          <EntryList
            key={`improvement-${weekStart}`}
            id="improvement"
            title="How I'll improve"
            empty="No improvements yet."
            fieldLabel="Improvement for this week"
            addLabel="Add Improvement"
            placeholder="What will you change?"
            items={improvements}
            onAdd={(title) => onAdd("improvement", title)}
            onDelete={onDelete}
            showAdd
          />
        </Slot>
      </ReviewGrid>
    </Section>
  );
};

LastWeekReview.propTypes = {
  weekStart: PropTypes.string.isRequired,
  bigWins: PropTypes.arrayOf(itemShape).isRequired,
  improvements: PropTypes.arrayOf(itemShape).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

/** Planning section shown below the review of last week. */
export const UpcomingWeekPlan = ({ weekStart, plans, onAdd, onDelete }) => {
  const headingId = useId();

  return (
    <Section aria-labelledby={headingId}>
      <HeadingRow>
        <Heading id={headingId}>Planning upcoming week</Heading>
        <Range>
          {shortDate(weekStart)} – {shortDate(endOfWeekSaturday(weekStart))}
        </Range>
      </HeadingRow>
      <WeekPlanColumns weekStart={weekStart} plans={plans} onAdd={onAdd} onDelete={onDelete} />
    </Section>
  );
};

UpcomingWeekPlan.propTypes = {
  weekStart: PropTypes.string.isRequired,
  plans: PropTypes.objectOf(PropTypes.arrayOf(itemShape)).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

const emptyWeek = {
  big_wins: [],
  improvements: [],
  plans: {}
};

const SPINNER_DELAY_MS = 3000;

/** Weekly dashboard board — loads and saves review items the way DailyBoard handles focus items. */
const WeeklyBoard = ({ weekStart }) => {
  const [week, setWeek] = useState(emptyWeek);
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");
  const activeWeek = useRef(weekStart);
  const latestRequest = useRef(0);

  const loadWeek = useCallback(async (nextWeekStart) => {
    if (nextWeekStart !== activeWeek.current) return;
    const requestId = (latestRequest.current += 1);
    setLoading(true);
    setError("");
    try {
      const payload = await fetchWeek(nextWeekStart);
      if (requestId === latestRequest.current) setWeek({ ...emptyWeek, ...payload });
    } catch (loadError) {
      if (requestId === latestRequest.current) {
        setWeek(emptyWeek);
        setError(statusErrorMessage(loadError));
      }
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    activeWeek.current = weekStart;
    setWeek(emptyWeek);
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
      if (weekStart === activeWeek.current) setError(statusErrorMessage(actionError));
    }
  };

  const addItem = (kind, title) => run(() => createWeekReviewItem(weekStart, { kind, title }));
  const removeItem = (item) => run(() => deleteWeekReviewItem(item.id));

  return (
    <>
      {showSpinner ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      <WeeklyBoardGrid>
        <LastWeekReview
          weekStart={weekStart}
          bigWins={week.big_wins || []}
          improvements={week.improvements || []}
          onAdd={addItem}
          onDelete={removeItem}
        />
        <UpcomingWeekPlan
          weekStart={weekStart}
          plans={week.plans || {}}
          onAdd={addItem}
          onDelete={removeItem}
        />
      </WeeklyBoardGrid>
    </>
  );
};

WeeklyBoard.propTypes = {
  weekStart: PropTypes.string.isRequired
};

export default WeeklyBoard;
