import JournalEntryCount from "./JournalEntryCount";

const meta = {
  title: "Habits/JournalEntryCount",
  component: JournalEntryCount,
  args: { count: 2 }
};

export default meta;

export const Default = {};

export const Zero = { args: { count: 0 } };

export const Compact = { args: { count: 4, compact: true } };
