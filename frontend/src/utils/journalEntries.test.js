import { groupJournalEntriesByDate, journalTitle } from "./journalEntries";

describe("journalEntries", () => {
  it("groups entries by date in their original order", () => {
    const rows = [
      { id: 1, date: "2026-12-28" },
      { id: 2, date: "2026-12-29" },
      { id: 3, date: "2026-12-28" }
    ];

    expect(groupJournalEntriesByDate(rows)).toEqual({
      "2026-12-28": [rows[0], rows[2]],
      "2026-12-29": [rows[1]]
    });
    expect(groupJournalEntriesByDate(null)).toEqual({});
  });

  it("labels entries without a title", () => {
    expect(journalTitle({ title: " Morning " })).toBe("Morning");
    expect(journalTitle({ title: "  " })).toBe("Untitled");
  });
});
