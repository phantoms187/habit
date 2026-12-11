import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import DashboardPage from "./DashboardPage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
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
    expect(screen.queryByText("Add Excitement")).not.toBeInTheDocument();
    expect(screen.queryByText("Add Task")).not.toBeInTheDocument();
    expect(screen.queryByText("Add Note")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Upload audio" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start recording" })).not.toBeInTheDocument();
  });

  it("shows add buttons only after the Dashboard pencil enters edit mode", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText("I'm Excited about:");

    expect(screen.queryByText("Add Priority")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByText("Add Excitement")).toBeInTheDocument();
    expect(screen.getByText("Add Exercise")).toBeInTheDocument();
    expect(screen.getByText("Add Priority")).toBeInTheDocument();
    expect(screen.getByText("Add Task")).toBeInTheDocument();
    expect(screen.getByText("Add Note")).toBeInTheDocument();
    expect(screen.getByText("Add activity")).toBeInTheDocument();
    expect(screen.getByText("Add countdown")).toBeInTheDocument();
    expect(screen.getByText("Add tracker")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload audio" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start recording" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Done editing" }));
    expect(screen.queryByText("Add Task")).not.toBeInTheDocument();
    expect(screen.queryByText("Add Note")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Upload audio" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start recording" })).not.toBeInTheDocument();
  });

  it("starts edit mode as a blank slate and restores content in display mode", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText("Sunshine");

    expect(screen.getByText("Ship it")).toBeInTheDocument();
    expect(screen.getByText("Make tea")).toBeInTheDocument();
    expect(screen.getByText("Go slowly.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(screen.queryByText("Sunshine")).not.toBeInTheDocument();
    expect(screen.queryByText("Ship it")).not.toBeInTheDocument();
    expect(screen.queryByText("Make tea")).not.toBeInTheDocument();
    expect(screen.queryByText("Go slowly.")).not.toBeInTheDocument();
    expect(screen.queryByText("No excitement yet.")).not.toBeInTheDocument();
    expect(screen.queryByText("No priorities yet.")).not.toBeInTheDocument();
    expect(screen.queryByText(/No todos yet/)).not.toBeInTheDocument();
    expect(screen.queryByText(/No notes yet/)).not.toBeInTheDocument();
    expect(screen.getByText("Add Excitement")).toBeInTheDocument();
    expect(screen.getByText("Add Exercise")).toBeInTheDocument();
    expect(screen.getByText("Add Priority")).toBeInTheDocument();
    expect(screen.getByText("Add Task")).toBeInTheDocument();
    expect(screen.getByText("Add Note")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Done editing" }));

    expect(screen.getByText("Sunshine")).toBeInTheDocument();
    expect(screen.getByText("Ship it")).toBeInTheDocument();
    expect(screen.getByText("Make tea")).toBeInTheDocument();
    expect(screen.getByText("Go slowly.")).toBeInTheDocument();
  });

  it("keeps non-daily views as scaffolds", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText("I'm Excited about:");

    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText("Weekly main page — scaffold for trip. to build out.")
    ).toBeInTheDocument();
    expect(screen.queryByText("I'm Excited about:")).not.toBeInTheDocument();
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
});
