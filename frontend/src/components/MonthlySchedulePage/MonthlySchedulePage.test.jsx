import { screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { localIsoDate, startOfMonth } from "../../utils/localDate";
import SchedulePage from "../SchedulePage/SchedulePage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

describe("Monthly schedule view (unified Schedule)", () => {
  beforeEach(() => {
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === startOfMonth(localIsoDate())
          ? [{ id: 20, title: "Month walk", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: []
    }));
  });

  it("loads a calendar month grid and month nav under the schedule view switcher", async () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("tab", { name: "Monthly" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();

    expect(await screen.findByRole("grid", { name: "Monthly schedule" })).toBeInTheDocument();
    expect(screen.getByText("Month walk")).toBeInTheDocument();

    await waitFor(() => {
      expect(api.fetchDay.mock.calls.length).toBeGreaterThan(20);
    });
  });

  it("shows blank loading without an empty-month flash", async () => {
    let resolveFirst;
    const first = new Promise((resolve) => {
      resolveFirst = resolve;
    });
    api.fetchDay.mockImplementation(async (date) => {
      await first;
      return { date, schedule_items: [], notes: [] };
    });

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByRole("grid", { name: "Monthly schedule" })).not.toBeInTheDocument();
    expect(screen.queryByText("Nothing scheduled.")).not.toBeInTheDocument();

    resolveFirst();
    expect(await screen.findByRole("grid", { name: "Monthly schedule" })).toBeInTheDocument();
  });
});
