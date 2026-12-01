import { screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { localIsoDate, startOfWeekSunday, weekRangeLabelParts } from "../../utils/localDate";
import SchedulePage from "../SchedulePage/SchedulePage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />,
  useAuth: () => ({
    isLoaded: true,
    isSignedIn: true,
    userId: "user_test",
    getToken: async () => "test-token"
  })
}));

describe("Weekly schedule view", () => {
  beforeEach(() => {
    const { resetScheduleRangeCache } = require("../../api/scheduleRangeCache");
    resetScheduleRangeCache();
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === startOfWeekSunday(localIsoDate())
          ? [{ id: 20, title: "Week walk", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: date === startOfWeekSunday(localIsoDate()) ? [{ id: 3, title: "Note", body: "Trail" }] : []
    }));
  });

  it("loads Sun–Sat day cards and week notes from /schedule/weekly", async () => {
    const thisWeek = startOfWeekSunday(localIsoDate());

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/weekly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    const { week, year, start, end } = weekRangeLabelParts(thisWeek);
    expect(screen.getByText(`Week ${week}`)).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === "P" &&
          node.textContent ===
            `${start.weekday}, ${start.month} ${start.day}${start.suffix} - ${end.weekday}, ${end.month} ${end.day}${end.suffix}, ${year}`
      )
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();

    expect(await screen.findByText("Week walk")).toBeInTheDocument();
    expect(screen.getByText("Trail")).toBeInTheDocument();
    expect(screen.getByText("Notes")).toBeInTheDocument();

    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalledTimes(7);
    });
  });
});
