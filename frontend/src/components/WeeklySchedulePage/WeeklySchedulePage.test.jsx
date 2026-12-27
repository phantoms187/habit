import { screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import {
  daysOfWeekSunday,
  formatLocalIsoDate,
  formatWeekRangeLabel,
  localIsoDate,
  startOfWeekSunday,
  weekRangeLabelParts
} from "../../utils/localDate";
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
  }),
  useUser: () => ({
    isLoaded: true,
    user: { id: "user_test", externalAccounts: [] }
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
          ? [{ id: 20, title: "Week walk", starts_at: "08:00", ends_at: "08:30", category: "dogs" }]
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
    const { week } = weekRangeLabelParts(thisWeek);
    const rangeLabel = formatWeekRangeLabel(thisWeek);
    expect(screen.getByText(`Week ${week}`)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: `Choose week, currently ${rangeLabel}` })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();

    const title = await screen.findByText("Week walk");
    expect(screen.getByText("8:00am – 8:30am").parentElement).toBe(title.parentElement);
    expect(screen.getByText("dogs").parentElement).toBe(title.parentElement);
    expect(screen.getByText("Trail")).toBeInTheDocument();
    expect(screen.getByText("Notes")).toBeInTheDocument();
    expect(screen.getByLabelText("Weekly schedule")).toBeInTheDocument();
    // Same DayAgenda card as Daily / Android DayScheduleCard.
    daysOfWeekSunday(thisWeek).forEach((iso) => {
      expect(
        screen.getByText(
          formatLocalIsoDate(iso, { weekday: "short", month: "short", day: "numeric" })
        )
      ).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalledTimes(7);
    });
  });

  it("stacks days below 720px and lays them out in seven columns from 720px up", async () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/weekly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText("Week walk");
    const board = screen.getByLabelText("Weekly schedule");
    expect(board).toHaveStyle({ display: "grid", gridTemplateColumns: "1fr" });

    const classes = Array.from(board.classList).map((name) => `.${name}`);
    const wideRules = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .filter((rule) => rule.media?.mediaText.replace(/\s/g, "") === "(min-width:720px)")
      .flatMap((rule) => Array.from(rule.cssRules));

    expect(
      wideRules.some(
        (rule) =>
          classes.includes(rule.selectorText) &&
          rule.style.getPropertyValue("grid-template-columns").replace(/\s/g, "") ===
            "repeat(7,minmax(0,1fr))"
      )
    ).toBe(true);
  });
});
