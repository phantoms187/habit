import JournalDailyEntry from "./JournalDailyEntry";

const meta = {
  title: "Habits/JournalDailyEntry",
  component: JournalDailyEntry,
  args: {
    date: "2026-12-28",
    entry: { title: "Quiet morning", body: "Tea and a walk." },
    onSave: () => {}
  },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", flexDirection: "column", height: 640 }}>
        <Story />
      </div>
    )
  ]
};

export default meta;

export const Default = {};

export const Empty = {
  args: {
    entry: { title: "", body: "" }
  }
};
