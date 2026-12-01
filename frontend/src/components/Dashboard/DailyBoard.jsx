import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import EntryList from "../EntryList/EntryList";
import NoteList from "../NoteList";
import { useDashboardEdit } from "../SidebarLayout/DashboardEditContext";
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
import {
  Board,
  CardRow,
  ExcitementSlot,
  ExerciseSlot,
  LoadingOverlay,
  LoadingSpinner,
  NotesSlot,
  PrioritiesSlot,
  Status,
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

const DailyBoard = ({ date }) => {
  const { editing } = useDashboardEdit();
  const [day, setDay] = useState(emptyDay);
  const [loading, setLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [error, setError] = useState("");

  const loadDay = useCallback(async (nextDate) => {
    setLoading(true);
    setError("");
    try {
      const payload = await fetchDay(nextDate);
      setDay({ ...emptyDay, ...payload });
    } catch (loadError) {
      setDay(emptyDay);
      setError(loadError.message);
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

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadDay(date);
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const addFocus = (kind) => (title) => run(() => createFocusItem(date, { kind, title }));
  const removeFocus = (item) => run(() => deleteFocusItem(item.id));

  return (
    <>
      {showSpinner ? (
        <LoadingOverlay role="status" aria-live="polite" aria-label="Loading">
          <LoadingSpinner aria-hidden="true" />
        </LoadingOverlay>
      ) : null}
      {error ? <Status $error>{error}</Status> : null}
      <Board>
        <CardRow>
          <ExcitementSlot>
            <EntryList
              key={`excitement-${date}`}
              id="excitement"
              title="I'm Excited about:"
              empty="No excitement yet."
              fieldLabel="Excitement today"
              addLabel="Add Excitement"
              placeholder="What's happening"
              items={day.excitements || []}
              onAdd={addFocus("excitement")}
              onDelete={removeFocus}
              showAdd={editing}
            />
          </ExcitementSlot>
          <ExerciseSlot>
            <EntryList
              key={`exercise-${date}`}
              id="exercise"
              title="Exercise"
              subtitle="ripped yet?"
              empty="No exercise chosen yet."
              fieldLabel="Exercise for the day"
              addLabel="Add Exercise"
              placeholder="What's happening"
              items={day.exercises || []}
              onAdd={addFocus("exercise")}
              onDelete={removeFocus}
              showAdd={editing}
            />
          </ExerciseSlot>
        </CardRow>
        <CardRow>
          <PrioritiesSlot>
            <EntryList
              key={`priority-${date}`}
              id="priority"
              title="Priorities"
              subtitle="What are we getting done today?"
              empty="No priorities yet."
              fieldLabel="New priority"
              addLabel="Add Priority"
              placeholder="What's happening"
              items={day.priorities || []}
              onAdd={addFocus("priority")}
              onDelete={removeFocus}
              showAdd={editing}
            />
          </PrioritiesSlot>
          <TodosSlot>
            <TodoList
              key={`todos-${date}`}
              todos={day.todos}
              onAdd={(title) => run(() => createTodo(date, { title }))}
              onToggle={(todo) => run(() => updateTodo(todo.id, { completed: !todo.completed }))}
              onDelete={(todo) => run(() => deleteTodo(todo.id))}
              showAdd={editing}
            />
          </TodosSlot>
        </CardRow>
        <NotesSlot>
          <NoteList
            key={`notes-${date}`}
            notes={day.notes}
            onAdd={(note) => run(() => createNote(date, note))}
            onDelete={(note) => run(() => deleteNote(note.id))}
            showAdd={editing}
          />
        </NotesSlot>
      </Board>
    </>
  );
};

DailyBoard.propTypes = {
  date: PropTypes.string.isRequired
};

export default DailyBoard;
