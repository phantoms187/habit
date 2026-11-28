import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { formatMonthLabel, localIsoDate, startOfMonth } from "../../utils/localDate";
import MonthlySchedulePage from "./MonthlySchedulePage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

describe("MonthlySchedulePage", () => {
  beforeEach(() => {
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === thisMonth
          ? [{ id: 40, title: "Month kickoff", starts_at: "09:00", ends_at: "09:30" }]
          : [],
      notes: []
    }));
  });

  it("loads a calendar month grid, month nav, and nested monthly schedule nav", async () => {
    const thisMonth = startOfMonth(localIsoDate());

    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly-schedule"]}>
        <Routes>
          <Route path="/monthly-schedule" element={<MonthlySchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(formatMonthLabel(thisMonth))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Monthly section" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Daily section" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Weekly section" })).toBeInTheDocument();
    expect(screen.getByRole("grid", { name: "Monthly schedule" })).toBeInTheDocument();

    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();

    await waitFor(() => {
      expect(api.fetchDay.mock.calls.length).toBeGreaterThanOrEqual(28);
    });
  });

  it("navigates to /monthly from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly-schedule"]}>
        <Routes>
          <Route path="/monthly-schedule" element={<MonthlySchedulePage />} />
          <Route path="/monthly" element={<p>Monthly route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "monthly" }));
    expect(screen.getByText("Monthly route")).toBeInTheDocument();
  });

  it("keeps monthly schedule nested separately from daily and weekly schedule", () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly-schedule"]}>
        <Routes>
          <Route path="/monthly-schedule" element={<MonthlySchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    const monthlySection = screen.getByRole("navigation", { name: "Monthly section" });
    const weeklySection = screen.getByRole("navigation", { name: "Weekly section" });
    const dailySection = screen.getByRole("navigation", { name: "Daily section" });
    expect(within(monthlySection).getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(within(weeklySection).getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(within(dailySection).getByRole("button", { name: "schedule" })).toBeInTheDocument();
  });
});
