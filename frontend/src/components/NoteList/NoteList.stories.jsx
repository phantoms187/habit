import { useState } from "react";
import NoteList from "./NoteList";

const meta = {
  title: "Habits/NoteList",
  component: NoteList
};

export default meta;

export const Interactive = {
  render: function InteractiveNotes() {
    const [notes, setNotes] = useState([
      { id: 1, title: "Intention", body: "Leave room for a slow afternoon." }
    ]);

    return (
      <NoteList
        notes={notes}
        onAdd={(note) => setNotes((current) => [{ ...note, id: Date.now() }, ...current])}
        onDelete={(note) => setNotes((current) => current.filter((item) => item.id !== note.id))}
      />
    );
  }
};
