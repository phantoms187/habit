import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import DaysUntilCard from "../DaysUntilCard";
import DogsCard from "../DogsCard";
import EntryList from "../EntryList/EntryList";
import NoteList from "../NoteList";
import RecordingsList from "../RecordingsList";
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
import { CALENDAR_SYNCED_EVENT } from "../../utils/calendarSyncEvents";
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

const DailyBoard = ({ date }) => {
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
    const onSynced = () => {
      loadDay(date);
    };
    window.addEventListener(CALENDAR_SYNCED_EVENT, onSynced);
    return () => window.removeEventListener(CALENDAR_SYNCED_EVENT, onSynced);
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
      setError(statusErrorMessage(actionError));
    }
  };

  const addFocus = (kind) => (title) => run(() => createFocusItem(date, { kind, title }));
  const removeFocus = (item) => run(() => deleteFocusItem(item.id));

  const excitements = day.excitements || [];
  const exercises = day.exercises || [];
  const priorities = day.priorities || [];
  const todos = day.todos || [];
  const notes = day.notes || [];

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
              empty="No excitement yet."
              fieldLabel="Excitement today"
              addLabel="Add Excitement"
              placeholder="What's happening"
              items={excitements}
              onAdd={addFocus("excitement")}
              onDelete={removeFocus}
              showAdd
            />
          </ExcitementSlot>
          <TodosSlot>
            <TodoList
              key={`todos-${date}`}
              todos={todos}
              onAdd={(todo) => run(() => createTodo(date, todo))}
              onToggle={(todo) => run(() => updateTodo(todo.id, { completed: !todo.completed }))}
              onDelete={(todo) => run(() => deleteTodo(todo.id))}
              onUpdate={(todo, patch) => run(() => updateTodo(todo.id, patch))}
              showAdd
            />
          </TodosSlot>
          <NotesSlot>
            <NoteList
              key={`notes-${date}`}
              notes={notes}
              onAdd={(note) => run(() => createNote(date, note))}
              onDelete={(note) => run(() => deleteNote(note.id))}
              showAdd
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
              empty="No priorities yet."
              fieldLabel="New priority"
              addLabel="Add Priority"
              placeholder="What's happening"
              items={priorities}
              onAdd={addFocus("priority")}
              onDelete={removeFocus}
              showAdd
            />
          </PrioritiesSlot>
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
              items={exercises}
              onAdd={addFocus("exercise")}
              onDelete={removeFocus}
              showAdd
            />
          </ExerciseSlot>
          <RecordingsSlot>
            <RecordingsList key={`recordings-${date}`} date={date} showAdd />
          </RecordingsSlot>
        </BoardColumn>

        <BoardColumn>
          <DaysUntilSlot>
            <DaysUntilCard fromDate={localIsoDate()} />
          </DaysUntilSlot>
          <DogsSlot>
            <DogsCard />
          </DogsSlot>
          <TimesThisMonthSlot>
            <TimesThisMonthCard fromDate={localIsoDate()} />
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
