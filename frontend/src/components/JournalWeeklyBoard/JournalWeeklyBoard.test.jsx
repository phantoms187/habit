import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { daysOfWeekSunday, formatLocalIsoDate, startOfWeekSunday, localIsoDate } from "../../utils/localDate";
import JournalWeeklyBoard from "./JournalWeeklyBoard";
import * as api from "../../api/client";

jest.mock("../../api/client");

const weekStart = startOfWeekSunday(localIsoDate());
const note = { id: 4, week_start: weekStart, title: "Focus", body: "Write daily" };

const renderBoard = () =>
  renderWithTheme(
    <MemoryRouter>
      <JournalWeeklyBoard weekStart={weekStart} />
    </MemoryRouter>
  );

describe("JournalWeeklyBoard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.fetchJournalEntries.mockResolvedValue([
      { id: 1, date: weekStart, title: "Sunday pages", body: "" },
      { id: 2, date: weekStart, title: "Brunch", body: "" }
    ]);
    api.fetchJournalNotes.mockResolvedValue([]);
    api.createJournalNote.mockResolvedValue(note);
    api.deleteJournalNote.mockResolvedValue(null);
  });

  it("shows each day's journal entry count and a dash for empty days", async () => {
    renderBoard();

    const first = screen.getByLabelText(`Open journal for ${weekStart}`);
    expect(await within(first).findByRole("img", { name: "2 journal entries" })).toHaveTextContent("2");
    expect(screen.getAllByRole("img", { name: "No journal entries" })).toHaveLength(6);
    expect(screen.getAllByText("—")).toHaveLength(6);
    expect(screen.queryByText("Sunday pages")).not.toBeInTheDocument();
    daysOfWeekSunday(weekStart).forEach((iso) => {
      expect(
        screen.getByText(formatLocalIsoDate(iso, { weekday: "short", month: "short", day: "numeric" }))
      ).toBeInTheDocument();
    });
  });

  it("hides counts and note state until the week loads", async () => {
    let resolveEntries;
    let resolveNotes;
    api.fetchJournalEntries.mockImplementation(() => new Promise((done) => (resolveEntries = done)));
    api.fetchJournalNotes.mockImplementation(() => new Promise((done) => (resolveNotes = done)));
    renderBoard();

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/No notes yet/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Note" })).not.toBeInTheDocument();

    resolveEntries([]);
    resolveNotes([]);
    expect(await screen.findAllByRole("img", { name: "No journal entries" })).toHaveLength(7);
    expect(await screen.findByText(/No notes yet/)).toBeInTheDocument();
  });

  it("shows load errors without counts", async () => {
    api.fetchJournalEntries.mockRejectedValue(new Error("Could not load week"));
    renderBoard();

    expect(await screen.findByText("Could not load week")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("stores weekly journal notes through the journal notes API", async () => {
    const user = userEvent.setup();
    renderBoard();
    await waitFor(() => expect(api.fetchJournalNotes).toHaveBeenCalledWith(weekStart));

    await user.click(screen.getByRole("button", { name: "Add Note", expanded: false }));
    await user.type(screen.getByLabelText("Title"), "Focus");
    await user.type(screen.getByLabelText("Note"), "Write daily");
    api.fetchJournalNotes.mockResolvedValue([note]);
    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(api.createJournalNote).toHaveBeenCalledWith({
      week_start: weekStart,
      title: "Focus",
      body: "Write daily"
    });
    expect(await screen.findByText("Write daily")).toBeInTheDocument();

    api.fetchJournalNotes.mockResolvedValue([]);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(api.deleteJournalNote).toHaveBeenCalledWith(4);
    await waitFor(() => expect(screen.queryByText("Write daily")).not.toBeInTheDocument());
    expect(api.createNote).not.toHaveBeenCalled();
    expect(api.deleteNote).not.toHaveBeenCalled();
  });
});
