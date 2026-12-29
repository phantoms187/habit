import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { daysOfMonth, startOfMonth, localIsoDate } from "../../utils/localDate";
import JournalMonthlyBoard from "./JournalMonthlyBoard";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("../../hooks/useIsMobileViewport", () => ({
  useIsMobileViewport: () => false
}));

const monthStart = startOfMonth(localIsoDate());
const note = { id: 7, month_start: monthStart, title: "Theme", body: "Rest more" };

const renderBoard = () =>
  renderWithTheme(
    <MemoryRouter>
      <JournalMonthlyBoard monthStart={monthStart} />
    </MemoryRouter>
  );

describe("JournalMonthlyBoard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.fetchJournalEntries.mockResolvedValue([]);
    api.fetchJournalMonthNotes.mockResolvedValue([]);
    api.createJournalMonthNote.mockResolvedValue(note);
    api.deleteJournalMonthNote.mockResolvedValue(null);
  });

  it("shows the day number and journal entry count in each month cell", async () => {
    const dates = daysOfMonth(monthStart);
    api.fetchJournalEntries.mockResolvedValue(
      ["Month opener", "Second", "Third"].map((title, id) => ({ id, date: dates[0], title, body: "" }))
    );

    renderBoard();

    const grid = await screen.findByRole("grid", { name: "Monthly journal" });
    const first = within(grid).getByRole("gridcell", { name: `Open journal for ${dates[0]}` });
    expect(await within(first).findByRole("img", { name: "3 journal entries" })).toHaveTextContent("3");
    expect(within(grid).getAllByText("—")).toHaveLength(dates.length - 1);
    expect(within(grid).queryByText("Month opener")).not.toBeInTheDocument();
    expect(within(grid).getAllByText("1").length).toBeGreaterThan(0);
  });

  it("renders the grid without counts until the month loads", async () => {
    let resolve;
    api.fetchJournalEntries.mockImplementation(() => new Promise((done) => (resolve = done)));
    renderBoard();

    expect(screen.getByRole("grid", { name: "Monthly journal" })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    resolve([]);
    expect((await screen.findAllByRole("img", { name: "No journal entries" })).length).toBeGreaterThan(27);
  });

  it("shows load errors without counts", async () => {
    api.fetchJournalEntries.mockRejectedValue(new Error("Could not load month"));
    renderBoard();

    expect(await screen.findByText("Could not load month")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("hides note state until the month's notes load", async () => {
    let resolveNotes;
    api.fetchJournalMonthNotes.mockImplementation(() => new Promise((done) => (resolveNotes = done)));
    renderBoard();
    await screen.findAllByRole("img", { name: "No journal entries" });

    expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/No notes yet/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Note" })).not.toBeInTheDocument();

    resolveNotes([]);
    expect(await screen.findByText(/No notes yet/)).toBeInTheDocument();
  });

  it("shows note load errors and keeps adding a note unavailable", async () => {
    api.fetchJournalMonthNotes.mockRejectedValue(new Error("Could not load notes"));
    renderBoard();

    expect(await screen.findByText("Could not load notes")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Note" })).not.toBeInTheDocument();
  });

  it("stores monthly journal notes through the monthly journal notes API", async () => {
    const user = userEvent.setup();
    renderBoard();
    await waitFor(() => expect(api.fetchJournalMonthNotes).toHaveBeenCalledWith(monthStart));

    await user.click(await screen.findByRole("button", { name: "Add Note", expanded: false }));
    await user.type(screen.getByLabelText("Title"), "Theme");
    await user.type(screen.getByLabelText("Note"), "Rest more");
    api.fetchJournalMonthNotes.mockResolvedValue([note]);
    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(api.createJournalMonthNote).toHaveBeenCalledWith({
      month_start: monthStart,
      title: "Theme",
      body: "Rest more"
    });
    expect(await screen.findByText("Rest more")).toBeInTheDocument();

    api.fetchJournalMonthNotes.mockResolvedValue([]);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(api.deleteJournalMonthNote).toHaveBeenCalledWith(7);
    await waitFor(() => expect(screen.queryByText("Rest more")).not.toBeInTheDocument());
    expect(api.createJournalNote).not.toHaveBeenCalled();
    expect(api.deleteJournalNote).not.toHaveBeenCalled();
    expect(api.createNote).not.toHaveBeenCalled();
    expect(api.deleteNote).not.toHaveBeenCalled();
  });
});
