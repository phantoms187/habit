import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import SchedulePage from "./SchedulePage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

const payload = {
  id: 1,
  date: "2026-11-13",
  schedule_items: [{ id: 20, title: "Walk", starts_at: "08:00", ends_at: "08:30" }],
  wake_at: "07:11",
  bed_at: "00:11"
};

const renderDashboard = (path = "/dashboard/daily") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard/:view" element={<SchedulePage />} />
        <Route path="/dashboard" element={<p>Dashboard hub</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("SchedulePage (Dashboard shell)", () => {
  beforeEach(() => {
    api.fetchDay.mockResolvedValue(payload);
  });

  it("loads today's schedule with Dashboard view switcher and single sidebar tab", async () => {
    renderDashboard();

    expect(screen.getByRole("tablist", { name: "Dashboard views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Monthly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Agenda" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Dashboard" })).toHaveLength(1);
    expect(await screen.findByText("Walk")).toBeInTheDocument();
    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalled();
    });
  });

  it("keeps period navigation under the view switcher", async () => {
    renderDashboard();
    expect(await screen.findByText("Walk")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  it("switches to weekly view from the top buttons only", async () => {
    const user = userEvent.setup();
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items: [],
      notes: []
    }));

    renderDashboard();
    await screen.findByText("Walk");
    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    await waitFor(() => {
      expect(api.fetchDay.mock.calls.length).toBeGreaterThanOrEqual(7);
    });
  });

  it("navigates to /dashboard from the sidebar Dashboard tab", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await user.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Dashboard hub")).toBeInTheDocument();
  });
});
