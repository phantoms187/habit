import { useCallback, useEffect, useState } from "react";
import AppLayout from "../AppLayout";
import DayPicker from "../DayPicker";
import NoteList from "../NoteList";
import ScheduleList from "../ScheduleList";
import TodoList from "../TodoList";
import {
  createNote,
  createScheduleItem,
  createTodo,
  deleteNote,
  deleteScheduleItem,
  deleteTodo,
  fetchDay,
  updateDay,
  updateTodo
} from "../../api/client";
import { Board, Status } from "./Dashboard.styles";

const todayIso = () => new Date().toISOString().slice(0, 10);

const emptyDay = {
  todos: [],
  schedule_items: [],
  notes: [],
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

  return (
    <AppLayout>
      <DayPicker date={date} today={today} onChange={setDate} />
      {status ? <Status>{status}</Status> : null}
      {error ? <Status $error>{error}</Status> : null}
      <Board>
        <TodoList
          todos={day.todos}
          onAdd={(title) => run(() => createTodo(date, { title }))}
          onToggle={(todo) => run(() => updateTodo(todo.id, { completed: !todo.completed }))}
          onDelete={(todo) => run(() => deleteTodo(todo.id))}
        />
        <ScheduleList
          items={day.schedule_items}
          wakeAt={day.wake_at || "07:11"}
          bedAt={day.bed_at || "00:11"}
          onWakeChange={(wakeAt) => run(() => updateDay(date, { wake_at: wakeAt }))}
          onBedChange={(bedAt) => run(() => updateDay(date, { bed_at: bedAt }))}
          onAdd={(item) => run(() => createScheduleItem(date, item))}
          onDelete={(item) => run(() => deleteScheduleItem(item.id))}
        />
        <NoteList
          notes={day.notes}
          onAdd={(note) => run(() => createNote(date, note))}
          onDelete={(note) => run(() => deleteNote(note.id))}
        />
      </Board>
    </AppLayout>
  );
};

export default Dashboard;
