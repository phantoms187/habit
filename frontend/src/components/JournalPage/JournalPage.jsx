import { UserButton } from "@clerk/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import Button from "../Button";
import { HeaderActions } from "../Header/Header.styles";
import JournalDailyEntry from "../JournalDailyEntry";
import JournalMonthlyBoard from "../JournalMonthlyBoard";
import JournalWeeklyBoard from "../JournalWeeklyBoard";
import SidebarLayout from "../SidebarLayout";
import { createJournalEntry, fetchJournalEntries, updateJournalEntry } from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import {
  isLocalIsoDate,
  localIsoDate,
  startOfMonth,
  startOfWeekSunday
} from "../../utils/localDate";
import { periodYear, renderPeriodNav } from "../SchedulePage/periodNav";
import ScheduleViewSwitcher, { TIMEFRAME_VIEWS } from "../SchedulePage/ScheduleViewSwitcher";
import { HeaderTimeframe, Status } from "../SchedulePage/SchedulePage.styles";
import { DailyJournal, JournalPane } from "./JournalPage.styles";

const VALID_VIEWS = new Set(TIMEFRAME_VIEWS.map((view) => view.id));

const JournalPage = () => {
  const { view: viewParam } = useParams();
  const activeView = viewParam || "daily";
  const today = localIsoDate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dateParam = searchParams.get("date");
  const dateFromQuery = isLocalIsoDate(dateParam) ? dateParam : null;
  const [date, setDateState] = useState(() => dateFromQuery || today);
  const [weekStart, setWeekStart] = useState(() => startOfWeekSunday(dateFromQuery || today));
  const [monthStart, setMonthStart] = useState(() => startOfMonth(dateFromQuery || today));
  const [day, setDay] = useState({ date: null, entries: [] });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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

  const loadSeq = useRef(0);

  const loadDay = useCallback(async (nextDate) => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    setDay({ date: null, entries: [] });
    setEditing(null);
    setSaving(false);
    setError("");
    try {
      const payload = await fetchJournalEntries(nextDate, nextDate);
      if (loadSeq.current !== seq) return;
      setDay({ date: nextDate, entries: payload || [] });
    } catch (loadError) {
      if (loadSeq.current !== seq) return;
      setDay({ date: nextDate, entries: [] });
      setError(statusErrorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    if (activeView !== "daily") return undefined;
    loadDay(date);
    return () => {
      loadSeq.current += 1;
      setDay({ date: null, entries: [] });
      setEditing(null);
      setSaving(false);
    };
  }, [activeView, date, loadDay]);

  const loading = day.date !== date;
  const editorOpen = activeView === "daily" && !loading && Boolean(editing);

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

  const openEditor = (entry) => {
    setError("");
    setEditing({ entry });
  };

  const closeEditor = () => {
    setError("");
    setEditing(null);
  };

  const handleSave = async (journalEntry) => {
    const seq = loadSeq.current;
    const existing = editing?.entry;
    setSaving(true);
    setError("");
    try {
      const saved = existing
        ? await updateJournalEntry(existing.id, journalEntry)
        : await createJournalEntry({ date, ...journalEntry });
      if (loadSeq.current !== seq) return;
      setDay((current) => ({
        ...current,
        entries: existing
          ? current.entries.map((entry) => (entry.id === saved.id ? saved : entry))
          : [...current.entries, saved]
      }));
      setEditing(null);
    } catch (saveError) {
      if (loadSeq.current !== seq) return;
      setError(statusErrorMessage(saveError));
    } finally {
      if (loadSeq.current === seq) setSaving(false);
    }
  };

  if (!VALID_VIEWS.has(activeView)) {
    return <Navigate to="/journal/daily" replace />;
  }

  return (
    <SidebarLayout
      fillPane={editorOpen}
      year={activeView === "weekly" ? null : periodYear(activeView, date, weekStart, monthStart)}
      nav={
        <HeaderTimeframe>
          {periodNav}
          <ScheduleViewSwitcher
            activeView={activeView}
            basePath="/journal"
            ariaLabel="Journal views"
          />
        </HeaderTimeframe>
      }
      action={
        <HeaderActions>
          <Button variant="header" compact onClick={onToday}>
            Today
          </Button>
          <UserButton />
        </HeaderActions>
      }
    >
      {activeView === "daily" && loading ? <Status>Loading your journal...</Status> : null}
      {activeView === "daily" && error ? <Status $error>{error}</Status> : null}
      <JournalPane $fill={editorOpen}>
        {activeView === "daily" ? (
          <DailyJournal $fill={editorOpen}>
            <JournalDailyEntry
              date={date}
              entries={loading ? [] : day.entries}
              editing={editorOpen ? editing : null}
              loading={loading}
              saving={saving}
              onEdit={openEditor}
              onCancel={closeEditor}
              onSave={handleSave}
            />
          </DailyJournal>
        ) : null}
        {activeView === "weekly" ? <JournalWeeklyBoard weekStart={weekStart} /> : null}
        {activeView === "monthly" ? <JournalMonthlyBoard monthStart={monthStart} /> : null}
      </JournalPane>
    </SidebarLayout>
  );
};

export default JournalPage;
