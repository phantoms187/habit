import NoteCard from "./NoteCard";

const meta = {
  title: "Habits/NoteCard",
  component: NoteCard,
  args: {
    note: {
      id: 1,
      title: "Today's intention",
      body: "Move slowly and finish one meaningful thing."
    },
    onDelete: () => {}
  }
};

export default meta;

export const Default = {};

export const Untitled = {
  args: {
    note: { id: 2, title: "", body: "The rain made the soil smell like iron." }
  }
};
