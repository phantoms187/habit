import { UserButton } from "@clerk/clerk-react";
import { useCallback, useEffect, useState } from "react";
import AppLayout from "../AppLayout";
import Button from "../Button";
import DayPicker from "../DayPicker";
import EntryList from "../EntryList/EntryList";
import NoteList from "../NoteList";
import ScheduleList from "../ScheduleList";
import TodoList from "../TodoList";
import { HeaderActions } from "./Dashboard.styles";
import {
  createFocusItem,
  createNote,
  createScheduleItem,
  createTodo,
  deleteFocusItem,
  deleteNote,
  deleteScheduleItem,
  deleteTodo,
  fetchDay,
  updateDay,
  updateScheduleItem,
  updateTodo
} from "../../api/client";
import {
  Board,
  ExcitementSlot,
  ExerciseSlot,
  NotesSlot,
  PrioritiesSlot,
  ScheduleSlot,
  SideStack,
  Status,
  TodosSlot
} from "./Dashboard.styles";

const todayIso = () => new Date().toISOString().slice(0, 10);

const emptyDay = {
  todos: [],
  schedule_items: [],
  notes: [],
  excitements: [],
  exercises: [],
  priorities: [],
  wake_at: "07:11",
  bed_at: "00:11"
};

const Dashboard = () => {
  const today = todayIso();
  const [date, setDate] = useState(today);
  const [day, setDay] = useState(emptyDay);
  const [status, setStatus] = useState("Loading your day...");
  const [error, setError] = useState("");

  const loadDay = useCallback(async (nextDate) => {
    setStatus("Loading your day...");
    setError("");
    try {
      const payload = await fetchDay(nextDate);
      setDay(payload);
      setStatus("");
    } catch (loadError) {
      setDay(emptyDay);
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    setDay(emptyDay);
    loadDay(date);
  }, [date, loadDay]);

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
    <AppLayout
      nav={<DayPicker date={date} today={today} onChange={setDate} variant="header" />}
      action={
        <HeaderActions>
          <Button variant="header" compact onClick={() => setDate(today)}>
            Today
          </Button>
          <UserButton afterSignOutUrl="/" />
        </HeaderActions>
      }
    >
      {status ? <Status>{status}</Status> : null}
      {error ? <Status $error>{error}</Status> : null}
      <Board>
        <SideStack>
          <ExcitementSlot>
            <EntryList
              id="excitement"
              title="I'm Excited about:"
              empty="No excitement yet."
              fieldLabel="Excitement today"
              addLabel="Add Excitement"
              placeholder="What's happening"
              items={day.excitements || []}
              onAdd={addFocus("excitement")}
              onDelete={removeFocus}
            />
          </ExcitementSlot>
          <ExerciseSlot>
            <EntryList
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
            />
          </ExerciseSlot>
          <PrioritiesSlot>
            <EntryList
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
            />
          </PrioritiesSlot>
          <TodosSlot>
            <TodoList
              todos={day.todos}
              onAdd={(title) => run(() => createTodo(date, { title }))}
              onToggle={(todo) => run(() => updateTodo(todo.id, { completed: !todo.completed }))}
              onDelete={(todo) => run(() => deleteTodo(todo.id))}
            />
          </TodosSlot>
        </SideStack>
        <ScheduleSlot>
          <ScheduleList
            items={day.schedule_items}
            wakeAt={day.wake_at || ""}
            bedAt={day.bed_at || ""}
            onWakeChange={(wakeAt) => run(() => updateDay(date, { wake_at: wakeAt }))}
            onBedChange={(bedAt) => run(() => updateDay(date, { bed_at: bedAt }))}
            onAdd={(item) => run(() => createScheduleItem(date, item))}
            onUpdate={(id, item) => run(() => updateScheduleItem(id, item))}
            onDelete={(item) => run(() => deleteScheduleItem(item.id))}
          />
        </ScheduleSlot>
        <NotesSlot>
          <NoteList
            notes={day.notes}
            onAdd={(note) => run(() => createNote(date, note))}
            onDelete={(note) => run(() => deleteNote(note.id))}
          />
        </NotesSlot>
      </Board>
    </AppLayout>
  );
};

export default Dashboard;
