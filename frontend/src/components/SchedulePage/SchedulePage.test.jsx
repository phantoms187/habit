import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { formatLocalIsoDate, localIsoDate } from "../../utils/localDate";
import SchedulePage from "./SchedulePage";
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

const payload = {
  id: 1,
  date: "2026-11-13",
  schedule_items: [{ id: 20, title: "Walk", starts_at: "08:00", ends_at: "08:30", category: "dogs" }]
};

const renderSchedule = (path = "/schedule/daily") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/schedule/:view" element={<SchedulePage />} />
        <Route path="/dashboard/:view" element={<p>Dashboard hub</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("SchedulePage", () => {
  beforeEach(() => {
    api.fetchDay.mockResolvedValue(payload);
  });

  it("loads today's schedule with Schedule view switcher and dual sidebar tabs", async () => {
    renderSchedule();

    expect(screen.getByRole("tablist", { name: "Schedule views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Monthly" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Agenda" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
    const title = await screen.findByText("Walk");
    expect(screen.getByText("8:00am – 8:30am").parentElement).toBe(title.parentElement);
    expect(screen.getByText("dogs").parentElement).toBe(title.parentElement);
    expect(screen.getByText(dayCardTitle(localIsoDate()))).toBeInTheDocument();
    expect(screen.queryByText(/Wake Up/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Bed Time/)).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Add Event" }).length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalledWith(localIsoDate());
    });
  });

  it("loads the date from ?date= and shows Google-imported items on the weekly-style day card", async () => {
    api.fetchDay.mockImplementation(async (date) => ({
      ...payload,
      date,
      schedule_items: [
        {
          id: 21,
          title: "Imported standup",
          starts_at: "10:00",
          ends_at: "10:30",
          category_color: "#5484ED",
          sync_origin: "google"
        }
      ]
    }));

    renderSchedule("/schedule/daily?date=2026-11-28");

    expect(await screen.findByText("Imported standup")).toBeInTheDocument();
    expect(screen.getByText(dayCardTitle("2026-11-28"))).toBeInTheDocument();
    expect(api.fetchDay).toHaveBeenCalledWith("2026-11-28");
  });

  it("shows the selected day's year above the header date", async () => {
    renderSchedule("/schedule/daily?date=2027-03-04");
    await screen.findByText("Walk");
    const year = screen.getByText("2027");
    expect(year.nextElementSibling).toContainElement(screen.getByLabelText(/^Choose date/));
  });

  it("hides the header year on the weekly schedule only", async () => {
    const user = userEvent.setup();
    renderSchedule("/schedule/weekly?date=2027-03-04");
    await screen.findByLabelText("Weekly schedule");
    expect(screen.queryByText("2027")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Monthly" }));
    expect(screen.getByText("2027").nextElementSibling).toContainElement(
      screen.getByLabelText(/^Choose month/)
    );
  });

  it("gives the daily schedule two thirds of the width beside reusable events", async () => {
    renderSchedule();
    const walk = await screen.findByText("Walk");
    const reusable = screen.getByText("Reusable Events");
    const grid = walk.closest("[data-daily-grid]");
    expect(grid.children).toHaveLength(2);
    expect(grid.children[0]).toContainElement(walk);
    expect(grid.children[1]).toContainElement(reusable);

    const css = Array.from(document.querySelectorAll("style[data-styled]"))
      .map((style) => style.textContent)
      .join("");
    expect(css).toMatch(/@media \(min-width:901px\)\{[^}]*grid-template-columns:minmax\(0,2fr\) minmax\(0,1fr\)/);
  });

  it("keeps the view switcher under the date in the header", async () => {
    renderSchedule();
    expect(await screen.findByText("Walk")).toBeInTheDocument();
    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    const tablist = screen.getByRole("tablist", { name: "Schedule views" });
    expect(previous).toBeInTheDocument();
    expect(next).toBeInTheDocument();
    expect(previous.compareDocumentPosition(tablist) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveTextContent("Daily");
    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveTextContent("Weekly");
    expect(screen.getByRole("tab", { name: "Monthly" })).toHaveTextContent("Monthly");
    expect(screen.queryByRole("tab", { name: "Agenda" })).not.toBeInTheDocument();
  });

  it("redirects the removed agenda view to daily", async () => {
    renderSchedule("/schedule/agenda");
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByText("Walk")).toBeInTheDocument();
  });

  it("switches to weekly view from the top buttons only", async () => {
    const user = userEvent.setup();
    renderSchedule();
    await screen.findByText("Walk");
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items: [],
      notes: []
    }));
    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    await waitFor(() => {
      expect(api.fetchDay.mock.calls.length).toBeGreaterThanOrEqual(7);
    });
  });

  it("navigates to Dashboard from the sidebar", async () => {
    const user = userEvent.setup();
    renderSchedule();
    await user.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Dashboard hub")).toBeInTheDocument();
  });
  it("adds a reusable event to the selected day", async () => {
    const user = userEvent.setup();
    api.fetchReusableEvents.mockResolvedValue([
      { id: 5, title: "Stretch", category: "health", category_color: null, daily_task: true }
    ]);
    api.createScheduleItem.mockResolvedValue({ id: 40 });
    renderSchedule("/schedule/daily?date=2026-11-28");
    await screen.findByText("Walk");

    await user.click(await screen.findByRole("button", { name: "Stretch" }));
    await user.type(screen.getByLabelText("Start time"), "7:15am{Enter}");
    api.fetchDay.mockClear();
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));

    expect(api.createScheduleItem).toHaveBeenCalledWith("2026-11-28", {
      title: "Stretch",
      starts_at: "07:15",
      ends_at: null,
      category: "health",
      category_color: null,
      daily_task: true
    });
    await waitFor(() => expect(api.fetchDay).toHaveBeenCalledWith("2026-11-28"));

    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.queryByText("Reusable Events")).not.toBeInTheDocument();
    api.fetchReusableEvents.mockReset();
  });

  it("opens a day from weekly and keeps the daily cards from navigating", async () => {
    const user = userEvent.setup();
    const { resetScheduleRangeCache } = require("../../api/scheduleRangeCache");
    resetScheduleRangeCache();
    api.fetchReusableEvents.mockResolvedValue([{ id: 6, title: "Stretch", category: "health" }]);
    api.createScheduleItem.mockClear();
    api.createScheduleItem.mockResolvedValue({ id: 41 });
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      notes: [],
      schedule_items: date === "2026-11-22" ? payload.schedule_items : []
    }));
    const { container } = renderSchedule("/schedule/weekly?date=2026-11-28");

    await screen.findByText("Walk");
    const weekCard = screen.getByLabelText("Open schedule for 2026-11-28");
    await user.click(within(weekCard).getByText("Nothing scheduled."));
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    await screen.findByText("Nothing scheduled.");
    expect(container.querySelector("[data-open-day]")).toBeNull();

    await user.click(screen.getByText(dayCardTitle("2026-11-28")));
    await user.click(screen.getByText("Reusable Events"));
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");

    await user.click(await screen.findByRole("button", { name: "Stretch" }));
    await user.type(screen.getByLabelText("Start time"), "8:00am{Enter}");
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));
    expect(api.createScheduleItem).toHaveBeenCalledWith(
      "2026-11-28",
      expect.objectContaining({ title: "Stretch", starts_at: "08:00" })
    );
    api.fetchReusableEvents.mockReset();
  });

  it("shows daily tasks only on the daily view and events on every view", async () => {
    const user = userEvent.setup();
    const { resetScheduleRangeCache } = require("../../api/scheduleRangeCache");
    resetScheduleRangeCache();
    const today = localIsoDate();
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      notes: [],
      schedule_items:
        date === today
          ? [
              { id: 30, title: "Team meeting", starts_at: "09:00", daily_task: false },
              { id: 31, title: "Water plants", starts_at: "10:00", daily_task: true }
            ]
          : []
    }));

    renderSchedule();
    expect(await screen.findByText("Team meeting")).toBeInTheDocument();
    expect(screen.getByText("Water plants")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(await screen.findByText("Team meeting")).toBeInTheDocument();
    expect(screen.queryByText("Water plants")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Monthly" }));
    expect(await screen.findByRole("grid", { name: "Monthly schedule" })).toBeInTheDocument();
    expect(screen.getByText("Team meeting")).toBeInTheDocument();
    expect(screen.queryByText("Water plants")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Daily" }));
    expect(await screen.findByText("Water plants")).toBeInTheDocument();
    expect(screen.getByText("Team meeting")).toBeInTheDocument();
  });
});
