import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { formatWeekRangeLabel, localIsoDate, startOfWeekSunday } from "../../utils/localDate";
import WeeklySchedulePage from "./WeeklySchedulePage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

describe("WeeklySchedulePage", () => {
  beforeEach(() => {
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === startOfWeekSunday(localIsoDate())
          ? [{ id: 20, title: "Week walk", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: date === startOfWeekSunday(localIsoDate()) ? [{ id: 3, title: "Note", body: "Trail" }] : []
    }));
  });

  it("loads Sun–Sat day cards, week notes, and nested weekly schedule nav", async () => {
    const thisWeek = startOfWeekSunday(localIsoDate());

    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly-schedule"]}>
        <Routes>
          <Route path="/weekly-schedule" element={<WeeklySchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.getByText((_, node) => node?.tagName === "P" && node.textContent === formatWeekRangeLabel(thisWeek))
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Weekly section" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Daily section" })).toBeInTheDocument();

    expect(await screen.findByText("Week walk")).toBeInTheDocument();
    expect(screen.getByText("Trail")).toBeInTheDocument();
    expect(screen.getByText("Notes")).toBeInTheDocument();

    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalledTimes(7);
    });
  });

  it("navigates to /weekly from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly-schedule"]}>
        <Routes>
          <Route path="/weekly-schedule" element={<WeeklySchedulePage />} />
          <Route path="/weekly" element={<p>Weekly route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "weekly" }));
    expect(screen.getByText("Weekly route")).toBeInTheDocument();
  });

  it("keeps daily schedule nested separately from weekly schedule", () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly-schedule"]}>
        <Routes>
          <Route path="/weekly-schedule" element={<WeeklySchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    const weeklySection = screen.getByRole("navigation", { name: "Weekly section" });
    const dailySection = screen.getByRole("navigation", { name: "Daily section" });
    expect(within(weeklySection).getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(within(dailySection).getByRole("button", { name: "schedule" })).toBeInTheDocument();
  });
});
