export const journalTitle = (entry) => entry?.title?.trim() || "Untitled";

export const groupJournalEntriesByDate = (entries) =>
  (entries || []).reduce((groups, entry) => {
    (groups[entry.date] ||= []).push(entry);
    return groups;
  }, {});
