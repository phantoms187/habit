import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import {
  daysOfMonthGrid,
  daysOfWeekSunday,
  formatLocalIsoDate,
  localIsoDate,
  startOfMonth,
  startOfWeekSunday
} from "../../utils/localDate";
import JournalPage from "./JournalPage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />,
  useAuth: () => ({
    isLoaded: true,
    isSignedIn: true,
    userId: "user_test",
    getToken: async () => "test-token"
  }),
  useUser: () => ({
    isLoaded: true,
    user: { id: "user_test", externalAccounts: [] }
  })
}));

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const renderJournal = (path = "/journal/daily") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/journal/:view" element={<JournalPage />} />
        <Route path="/dashboard/:view" element={<p>Dashboard hub</p>} />
        <Route path="/schedule/:view" element={<p>Schedule hub</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("JournalPage", () => {
  let rows;

  beforeEach(() => {
    rows = [
      {
        id: 9,
        date: startOfWeekSunday(localIsoDate()),
        title: "Quiet morning",
        body: "Tea and a walk."
      }
    ];
    api.fetchJournalEntries.mockImplementation(async (start, end) =>
      rows.filter((row) => row.date >= start && row.date <= end)
    );
    api.fetchJournalNotes.mockResolvedValue([]);
    api.fetchJournalMonthNotes.mockResolvedValue([]);
    api.createJournalEntry.mockImplementation(async (values) => {
      const row = { id: 10 + rows.length, ...values };
      rows = [...rows, row];
      return row;
    });
    api.updateJournalEntry.mockImplementation(async (id, values) => {
      rows = rows.map((row) => (row.id === id ? { ...row, ...values } : row));
      return rows.find((row) => row.id === id);
    });
  });

  const today = () => localIsoDate();
  const pane = () => screen.getByLabelText("App navigation").nextElementSibling;

  it("loads the daily journal with Journal views and a Journal nav button", async () => {
    renderJournal();

    expect(screen.getByRole("button", { name: "Journal" })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Journal views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(screen.getByRole("button", { name: "New entry" })).toBeEnabled());
    expect(api.fetchJournalEntries).toHaveBeenCalledWith(today(), today());
    expect(getComputedStyle(screen.getByText(dayCardTitle(today()))).fontFamily).toContain("Nunito");
    expect(screen.queryByRole("tab", { name: "Agenda" })).not.toBeInTheDocument();
    expect(screen.queryByText("Notes")).not.toBeInTheDocument();
  });

  it("creates several entries, collapses the editor after saving, and edits one by id", async () => {
    const user = userEvent.setup();
    rows = [];
    renderJournal();
    expect(await screen.findByText("No journal entries for this day yet.")).toBeInTheDocument();

    for (const title of ["Morning", "Evening"]) {
      await user.click(screen.getByRole("button", { name: "New entry" }));
      expect(getComputedStyle(pane()).flexDirection).toBe("column");
      await user.type(screen.getByLabelText("Title"), title);
      await user.type(screen.getByLabelText("Entry"), `${title} notes`);
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(await screen.findByRole("article", { name: title })).toHaveTextContent(`${title} notes`);
      expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
      expect(getComputedStyle(pane()).display).toBe("grid");
    }
    expect(api.createJournalEntry).toHaveBeenCalledWith({
      date: today(),
      title: "Evening",
      body: "Evening notes"
    });

    await user.click(screen.getByRole("button", { name: "Edit Evening" }));
    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Night");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("article", { name: "Night" })).toBeInTheDocument();
    expect(api.updateJournalEntry).toHaveBeenCalledWith(11, { title: "Night", body: "Evening notes" });
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("waits quietly for the day's entries before allowing edits", async () => {
    let resolve;
    api.fetchJournalEntries.mockImplementation(() => new Promise((done) => (resolve = done)));
    renderJournal();

    expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
    expect(screen.queryByText("No journal entries for this day yet.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New entry" })).toBeDisabled();

    resolve([]);
    expect(await screen.findByText("No journal entries for this day yet.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New entry" })).toBeEnabled();
  });

  it("shows a load error and keeps new entries disabled", async () => {
    api.fetchJournalEntries.mockRejectedValue(new Error("Could not load journal"));
    renderJournal();

    expect(await screen.findByText("Could not load journal")).toBeInTheDocument();
    expect(screen.queryByText("No journal entries for this day yet.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New entry" })).toBeDisabled();
  });

  it("keeps the editor open when saving fails and discards on cancel", async () => {
    const user = userEvent.setup();
    rows = [];
    api.createJournalEntry.mockRejectedValueOnce(new Error("nope"));
    renderJournal();
    await screen.findByText("No journal entries for this day yet.");

    await user.click(screen.getByRole("button", { name: "New entry" }));
    await user.type(screen.getByLabelText("Title"), "Draft");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeEnabled());
    expect(screen.getByLabelText("Title")).toHaveValue("Draft");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("No journal entries for this day yet.")).toBeInTheDocument();
  });

  it("shows weekly day rectangles with journal entry counts and notes", async () => {
    const thisWeek = startOfWeekSunday(localIsoDate());
    renderJournal("/journal/weekly");

    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByLabelText("Weekly journal")).toBeInTheDocument();
    daysOfWeekSunday(thisWeek).forEach((iso) => {
      expect(screen.getByText(dayCardTitle(iso))).toBeInTheDocument();
    });
    expect(await screen.findByRole("img", { name: "1 journal entry" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Notes" })).toBeInTheDocument();
    expect(screen.queryByText("Quiet morning")).not.toBeInTheDocument();
    expect(api.fetchJournalEntries).toHaveBeenCalled();
  });

  it("shows a monthly calendar with journal entry counts", async () => {
    const monthStart = startOfMonth(localIsoDate());
    renderJournal("/journal/monthly");

    expect(screen.getByRole("tab", { name: "Monthly" })).toHaveAttribute("aria-selected", "true");
    const grid = await screen.findByRole("grid", { name: "Monthly journal" });
    expect(await within(grid).findByRole("img", { name: "1 journal entry" })).toBeInTheDocument();
    expect(daysOfMonthGrid(monthStart).length).toBeGreaterThan(27);
    expect(screen.queryByText("Nothing scheduled.")).not.toBeInTheDocument();
  });

  it("opens the daily journal from a weekly day card", async () => {
    const user = userEvent.setup();
    const thisWeek = startOfWeekSunday(localIsoDate());
    renderJournal("/journal/weekly");
    await screen.findByLabelText("Weekly journal");

    await user.click(screen.getByLabelText(`Open journal for ${thisWeek}`));
    expect(await screen.findByRole("article", { name: "Quiet morning" })).toBeInTheDocument();
    expect(api.fetchJournalEntries).toHaveBeenLastCalledWith(thisWeek, thisWeek);
  });
});
