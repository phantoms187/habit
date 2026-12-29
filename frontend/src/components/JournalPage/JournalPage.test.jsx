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
  beforeEach(() => {
    api.fetchJournalEntry.mockResolvedValue({
      id: 9,
      date: localIsoDate(),
      title: "Quiet morning",
      body: "Tea and a walk."
    });
    api.saveJournalEntry.mockImplementation(async (date, journal_entry) => ({
      id: 9,
      date,
      ...journal_entry
    }));
    api.fetchJournalEntries.mockImplementation(async (start, end) => {
      const rows = [];
      let cursor = start;
      while (cursor <= end) {
        rows.push({
          id: cursor === start ? 9 : null,
          date: cursor,
          title: cursor === start ? "Quiet morning" : "",
          body: cursor === start ? "Tea and a walk." : ""
        });
        const next = new Date(`${cursor}T00:00:00`);
        next.setDate(next.getDate() + 1);
        const y = next.getFullYear();
        const m = String(next.getMonth() + 1).padStart(2, "0");
        const d = String(next.getDate()).padStart(2, "0");
        cursor = `${y}-${m}-${d}`;
      }
      return rows;
    });
  });

  it("loads the daily journal with Journal views and a Journal nav button", async () => {
    renderJournal();

    expect(screen.getByRole("button", { name: "Journal" })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Journal views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Monthly" })).toBeInTheDocument();
    expect(await screen.findByLabelText("Title")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText("Title")).toHaveValue("Quiet morning");
    });
    expect(screen.getByLabelText("Entry")).toHaveValue("Tea and a walk.");
    const pane = screen.getByLabelText("App navigation").nextElementSibling;
    expect(getComputedStyle(pane).flexDirection).toBe("column");
    expect(screen.getByText(dayCardTitle(localIsoDate()))).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Agenda" })).not.toBeInTheDocument();
    expect(screen.queryByText("Notes")).not.toBeInTheDocument();
  });

  it("saves the selected day's journal entry", async () => {
    const user = userEvent.setup();
    renderJournal();
    await waitFor(() => {
      expect(screen.getByLabelText("Title")).toHaveValue("Quiet morning");
    });

    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Slow morning");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(api.saveJournalEntry).toHaveBeenCalledWith(localIsoDate(), {
        title: "Slow morning",
        body: "Tea and a walk."
      });
    });
  });

  it("shows weekly day rectangles with centered journal titles", async () => {
    const thisWeek = startOfWeekSunday(localIsoDate());
    renderJournal("/journal/weekly");

    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByLabelText("Weekly journal")).toBeInTheDocument();
    daysOfWeekSunday(thisWeek).forEach((iso) => {
      expect(screen.getByText(dayCardTitle(iso))).toBeInTheDocument();
    });
    expect(await screen.findByText("Quiet morning")).toBeInTheDocument();
    expect(screen.queryByText("Tea and a walk.")).not.toBeInTheDocument();
    expect(api.fetchJournalEntries).toHaveBeenCalled();
  });

  it("shows a monthly calendar with journal titles instead of activities", async () => {
    const monthStart = startOfMonth(localIsoDate());
    renderJournal("/journal/monthly");

    expect(screen.getByRole("tab", { name: "Monthly" })).toHaveAttribute("aria-selected", "true");
    const grid = await screen.findByRole("grid", { name: "Monthly journal" });
    expect(within(grid).getByText("Quiet morning")).toBeInTheDocument();
    expect(daysOfMonthGrid(monthStart).length).toBeGreaterThan(27);
    expect(screen.queryByText("Nothing scheduled.")).not.toBeInTheDocument();
  });

  it("opens the daily journal from a weekly day card", async () => {
    const user = userEvent.setup();
    const thisWeek = startOfWeekSunday(localIsoDate());
    renderJournal("/journal/weekly");
    await screen.findByLabelText("Weekly journal");

    await user.click(screen.getByLabelText(`Open journal for ${thisWeek}`));
    expect(await screen.findByLabelText("Title")).toBeInTheDocument();
    await waitFor(() => {
      expect(api.fetchJournalEntry).toHaveBeenCalledWith(thisWeek);
    });
  });
});
