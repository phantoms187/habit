import PropTypes from "prop-types";
import { useCallback, useEffect, useRef, useState } from "react";
import DaysUntilCard from "../DaysUntilCard";
import DogsCard from "../DogsCard";
import EntryList from "../EntryList/EntryList";
import NoteList from "../NoteList";
import RecordingsList from "../RecordingsList";
import { useDashboardEdit } from "../SidebarLayout/DashboardEditContext";
import TimesThisMonthCard from "../TimesThisMonthCard";
import TodoList from "../TodoList";
import {
  createFocusItem,
  createNote,
  createTodo,
  deleteFocusItem,
  deleteNote,
  deleteTodo,
  fetchDay,
  updateTodo
} from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { localIsoDate } from "../../utils/localDate";
import {
  BoardColumn,
  DailyBoardGrid,
  DaysUntilSlot,
  DogsSlot,
  ExcitementSlot,
  ExerciseSlot,
  LoadingOverlay,
  LoadingSpinner,
  NotesSlot,
  PrioritiesSlot,
  RecordingsSlot,
  Status,
  TimesThisMonthSlot,
  TodosSlot
} from "./Dashboard.styles";

const emptyDay = {
  todos: [],
  notes: [],
  excitements: [],
  exercises: [],
  priorities: []
};

const SPINNER_DELAY_MS = 3000;

const idsOf = (items) => new Set((items || []).map((item) => item.id));

const withoutHidden = (items, hidden) => (items || []).filter((item) => !hidden.has(item.id));

/** Edit mode is blank until the baseline snapshot exists; then only post-edit adds show. */
const visibleWhileEditing = (items, hidden) => (hidden ? withoutHidden(items, hidden) : []);

const DailyBoard = ({ date }) => {
  const { editing } = useDashboardEdit();
  const [day, setDay] = useState(emptyDay);
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");
  const [editEpoch, setEditEpoch] = useState(0);
  const [hiddenIds, setHiddenIds] = useState(null);
  const capturedEpoch = useRef(0);

  const loadDay = useCallback(async (nextDate) => {
    setLoading(true);
    setError("");
    try {
      const payload = await fetchDay(nextDate);
      setDay({ ...emptyDay, ...payload });
    } catch (loadError) {
      setDay(emptyDay);
      setError(statusErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setDay(emptyDay);
    loadDay(date);
  }, [date, loadDay]);

  useEffect(() => {
    if (!loading) {
      setShowSpinner(false);
      return undefined;
    }
    const timer = setTimeout(() => setShowSpinner(true), SPINNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [loading]);

  // Edit mode starts as a blank slate: hide items present when edit began (or date changed).
  useEffect(() => {
    if (editing) {
      setEditEpoch((current) => current + 1);
      return undefined;
    }
    capturedEpoch.current = 0;
    setHiddenIds(null);
    return undefined;
  }, [editing, date]);

  useEffect(() => {
    if (!editing || loading || capturedEpoch.current === editEpoch) return;
    capturedEpoch.current = editEpoch;
    setHiddenIds({
      excitements: idsOf(day.excitements),
      exercises: idsOf(day.exercises),
      priorities: idsOf(day.priorities),
      todos: idsOf(day.todos),
      notes: idsOf(day.notes)
    });
  }, [editing, loading, editEpoch, day]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadDay(date);
    } catch (actionError) {
      setError(statusErrorMessage(actionError));
    }
  };

  const addFocus = (kind) => (title) => run(() => createFocusItem(date, { kind, title }));
  const removeFocus = (item) => run(() => deleteFocusItem(item.id));

  const blankEdit = editing;
  const excitements = blankEdit
    ? visibleWhileEditing(day.excitements, hiddenIds?.excitements)
    : day.excitements || [];
  const exercises = blankEdit
    ? visibleWhileEditing(day.exercises, hiddenIds?.exercises)
    : day.exercises || [];
  const priorities = blankEdit
    ? visibleWhileEditing(day.priorities, hiddenIds?.priorities)
    : day.priorities || [];
  const todos = blankEdit ? visibleWhileEditing(day.todos, hiddenIds?.todos) : day.todos || [];
  const notes = blankEdit ? visibleWhileEditing(day.notes, hiddenIds?.notes) : day.notes || [];

  return (
    <>
      {showSpinner ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      <DailyBoardGrid>
        <BoardColumn>
          <ExcitementSlot>
            <EntryList
              key={`excitement-${date}`}
              id="excitement"
              title="I'm Excited about:"
              empty={blankEdit ? "" : "No excitement yet."}
              fieldLabel="Excitement today"
              addLabel="Add Excitement"
              placeholder="What's happening"
              items={excitements}
              onAdd={addFocus("excitement")}
              onDelete={removeFocus}
              showAdd={editing}
            />
          </ExcitementSlot>
          <TodosSlot>
            <TodoList
              key={`todos-${date}`}
              todos={todos}
              onAdd={(title) => run(() => createTodo(date, { title }))}
              onToggle={(todo) => run(() => updateTodo(todo.id, { completed: !todo.completed }))}
              onDelete={(todo) => run(() => deleteTodo(todo.id))}
              showAdd={editing}
              empty={blankEdit ? "" : undefined}
            />
          </TodosSlot>
          <NotesSlot>
            <NoteList
              key={`notes-${date}`}
              notes={notes}
              onAdd={(note) => run(() => createNote(date, note))}
              onDelete={(note) => run(() => deleteNote(note.id))}
              showAdd={editing}
              empty={blankEdit ? "" : undefined}
            />
          </NotesSlot>
        </BoardColumn>

        <BoardColumn>
          <PrioritiesSlot>
            <EntryList
              key={`priority-${date}`}
              id="priority"
              title="Priorities"
              subtitle="What are we getting done today?"
              empty={blankEdit ? "" : "No priorities yet."}
              fieldLabel="New priority"
              addLabel="Add Priority"
              placeholder="What's happening"
              items={priorities}
              onAdd={addFocus("priority")}
              onDelete={removeFocus}
              showAdd={editing}
            />
          </PrioritiesSlot>
          <ExerciseSlot>
            <EntryList
              key={`exercise-${date}`}
              id="exercise"
              title="Exercise"
              subtitle="ripped yet?"
              empty={blankEdit ? "" : "No exercise chosen yet."}
              fieldLabel="Exercise for the day"
              addLabel="Add Exercise"
              placeholder="What's happening"
              items={exercises}
              onAdd={addFocus("exercise")}
              onDelete={removeFocus}
              showAdd={editing}
            />
          </ExerciseSlot>
          <RecordingsSlot>
            <RecordingsList
              key={`recordings-${date}`}
              date={date}
              showAdd={editing}
              empty={blankEdit ? "" : undefined}
            />
          </RecordingsSlot>
        </BoardColumn>

        <BoardColumn>
          <DaysUntilSlot>
            <DaysUntilCard
              fromDate={localIsoDate()}
              showAdd={editing}
              empty={blankEdit ? "" : undefined}
            />
          </DaysUntilSlot>
          <DogsSlot>
            <DogsCard showAdd={editing} empty={blankEdit ? "" : undefined} />
          </DogsSlot>
          <TimesThisMonthSlot>
            <TimesThisMonthCard
              fromDate={localIsoDate()}
              showAdd={editing}
              empty={blankEdit ? "" : undefined}
            />
          </TimesThisMonthSlot>
        </BoardColumn>
      </DailyBoardGrid>
    </>
  );
};

DailyBoard.propTypes = {
  date: PropTypes.string.isRequired
};

export default DailyBoard;
