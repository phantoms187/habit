import { JournalPane } from "../JournalPage/JournalPage.styles";
import { useState } from "react";
import JournalDailyEntry from "./JournalDailyEntry";

const sampleEntries = [
  { id: 1, title: "Quiet morning", body: "Tea and a walk." },
  { id: 2, title: "Evening", body: "Read a chapter before bed." }
];

const Interactive = ({ entries: initialEntries, editing: initialEditing = null, ...args }) => {
  const [entries, setEntries] = useState(initialEntries);
  const [editing, setEditing] = useState(initialEditing);
  const save = (values) => {
    const existing = editing?.entry;
    setEntries((current) =>
      existing
        ? current.map((entry) => (entry.id === existing.id ? { ...entry, ...values } : entry))
        : [...current, { id: Date.now(), ...values }]
    );
    setEditing(null);
  };

  return (
    <JournalDailyEntry
      {...args}
      entries={entries}
      editing={editing}
      onEdit={(entry) => setEditing({ entry })}
      onCancel={() => setEditing(null)}
      onSave={save}
    />
  );
};

const meta = {
  title: "Habits/JournalDailyEntry",
  component: JournalDailyEntry,
  args: { date: "2026-12-28", entries: sampleEntries },
  render: (args) => <Interactive {...args} />,
  decorators: [
    (Story) => (
      <JournalPane $fill style={{ height: 640 }}>
        <Story />
      </JournalPane>
    )
  ]
};

export default meta;

export const Default = {};

export const Editing = {
  args: { editing: { entry: sampleEntries[0] } }
};

export const Empty = {
  args: { entries: [] }
};
