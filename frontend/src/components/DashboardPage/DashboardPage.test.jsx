import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import DashboardPage from "./DashboardPage";
import * as api from "../../api/client";
import { localIsoDate, parseLocalIsoDate, shiftLocalIsoDate, startOfWeekSunday } from "../../utils/localDate";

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

const payload = {
  id: 1,
  date: "2026-11-13",
  todos: [{ id: 10, title: "Make tea", completed: false, position: 0 }],
  notes: [{ id: 30, title: "Intention", body: "Go slowly.", updated_at: "2026-11-13T12:00:00Z" }],
  excitements: [{ id: 40, title: "Sunshine", position: 0 }],
  exercises: [],
  priorities: [{ id: 50, title: "Ship it", position: 0 }]
};

const renderDashboard = (path = "/dashboard/daily") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard/:view" element={<DashboardPage />} />
        <Route path="/schedule" element={<p>Schedule hub</p>} />
        <Route path="/schedule/:view" element={<p>Schedule hub</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("DashboardPage", () => {
  beforeEach(() => {
    api.fetchDay.mockResolvedValue(payload);
  });

  it("restores daily main-page inputs under the header timeframe chrome", async () => {
    renderDashboard();

    expect(screen.getByRole("tablist", { name: "Dashboard views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Monthly" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Agenda" })).not.toBeInTheDocument();
    const previous = screen.getByRole("button", { name: "Previous" });
    const tablist = screen.getByRole("tablist", { name: "Dashboard views" });
    expect(previous.compareDocumentPosition(tablist) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(await screen.findByText("I'm Excited about:")).toBeInTheDocument();
    expect(screen.getByText("Priorities")).toBeInTheDocument();
    expect(screen.getByText("Recordings")).toBeInTheDocument();
    expect(screen.getByText("Exercise")).toBeInTheDocument();
    expect(await screen.findByText("Days until")).toBeInTheDocument();
    expect(screen.getByText("Dogs")).toBeInTheDocument();
    expect(screen.getByText("Times this month")).toBeInTheDocument();
    expect(screen.getByText("Sunshine")).toBeInTheDocument();
    expect(screen.getByText("Ship it")).toBeInTheDocument();
    expect(screen.getByText("Make tea")).toBeInTheDocument();
    expect(screen.getByText("Go slowly.")).toBeInTheDocument();
    expect(screen.queryByText(/scaffold for trip\./i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
    expect(screen.getByText("Add Excitement")).toBeInTheDocument();
    expect(screen.getByText("Add Task")).toBeInTheDocument();
    expect(screen.getByText("Add Note")).toBeInTheDocument();
    expect(screen.getByText("Add countdown")).toBeInTheDocument();
    expect(screen.getByText("Add activity")).toBeInTheDocument();
    expect(screen.getByText("Add tracker")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload audio" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start recording" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Dashboard" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("keeps daily entries visible with inline add controls", async () => {
    renderDashboard();
    await screen.findByText("Sunshine");

    expect(screen.getByText("Ship it")).toBeInTheDocument();
    expect(screen.getByText("Make tea")).toBeInTheDocument();
    expect(screen.getByText("Go slowly.")).toBeInTheDocument();
    expect(screen.getByText("Add Excitement")).toBeInTheDocument();
    expect(screen.getByText("Add Exercise")).toBeInTheDocument();
    expect(screen.getByText("Add Priority")).toBeInTheDocument();
    expect(screen.getByText("Add Task")).toBeInTheDocument();
    expect(screen.getByText("Add Note")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Done editing" })).not.toBeInTheDocument();
  });

  it("opens the weekly board from the timeframe tabs and follows week navigation", async () => {
    const user = userEvent.setup();
    const thisWeek = startOfWeekSunday(localIsoDate());
    api.fetchWeek.mockImplementation(async (weekStart) => ({
      week_start: weekStart,
      big_wins: [{ id: 1, kind: "big_win", title: `Win for ${weekStart}` }],
      improvements: []
    }));
    renderDashboard();
    await screen.findByText("I'm Excited about:");

    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByText(`Win for ${thisWeek}`)).toBeInTheDocument();
    expect(screen.getByText("Big wins")).toBeInTheDocument();
    expect(screen.getByText("How I'll improve")).toBeInTheDocument();
    expect(screen.queryByText("I'm Excited about:")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(
      await screen.findByText(`Win for ${shiftLocalIsoDate(thisWeek, 7)}`)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(await screen.findByText(`Win for ${thisWeek}`)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Monthly" }));
    expect(screen.getByText(/Monthly main page — scaffold/)).toBeInTheDocument();
    expect(screen.queryByText("Big wins")).not.toBeInTheDocument();
  });

  it("navigates to Schedule from the sidebar", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await user.click(screen.getByRole("button", { name: "Schedule" }));
    expect(screen.getByText("Schedule hub")).toBeInTheDocument();
  });

  it("reloads daily board when the date changes", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText("Sunshine");

    api.fetchDay.mockResolvedValue({
      ...payload,
      excitements: [{ id: 41, title: "Next day joy", position: 0 }]
    });
    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(await screen.findByText("Next day joy")).toBeInTheDocument();
    await waitFor(() => {
      expect(api.fetchDay.mock.calls.length).toBeGreaterThan(1);
    });
  });

  it("refreshes days-until counts when cycling forward, backward, wrapping months, and returning to today", async () => {
    const user = userEvent.setup();
    const today = localIsoDate();
    const todayDate = parseLocalIsoDate(today);
    const nextMonthStart = localIsoDate(
      new Date(todayDate.getFullYear(), todayDate.getMonth() + 1, 1)
    );
    const daysToNextMonth = Math.round(
      (parseLocalIsoDate(nextMonthStart).getTime() - todayDate.getTime()) / (24 * 60 * 60 * 1000)
    );
    const target = shiftLocalIsoDate(today, 12);

    api.fetchDaysUntilEntries.mockResolvedValue([
      { id: 1, title: "Horizon", date: target }
    ]);
    api.fetchDogs.mockResolvedValue([]);
    api.fetchTimesThisMonthEntries.mockResolvedValue([]);

    renderDashboard();

    expect(await screen.findByText("Horizon — 12 days until")).toBeInTheDocument();
    expect(screen.getByText("Sunshine")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Horizon — 11 days until")).toBeInTheDocument();
    expect(screen.getByText("Sunshine")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(await screen.findByText("Horizon — 12 days until")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(await screen.findByText("Horizon — 13 days until")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(await screen.findByText("Horizon — 12 days until")).toBeInTheDocument();

    for (let step = 0; step < daysToNextMonth; step += 1) {
      await user.click(screen.getByRole("button", { name: "Next" }));
    }
    expect(
      await screen.findByText(`Horizon — ${12 - daysToNextMonth} days until`)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(await screen.findByText("Horizon — 12 days until")).toBeInTheDocument();
  });
});
