import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { daysOfMonthGrid, localIsoDate, startOfMonth } from "../../utils/localDate";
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

const mockViewport = (compact) => {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: compact && String(query).includes("900"),
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn()
  }));
};

describe("Monthly schedule view", () => {
  beforeEach(() => {
    mockViewport(false);
    const { resetScheduleRangeCache } = require("../../api/scheduleRangeCache");
    resetScheduleRangeCache();
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === startOfMonth(localIsoDate())
          ? [{ id: 20, title: "Month walk", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: []
    }));
  });

  it("loads a calendar month grid under the Schedule view switcher", async () => {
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
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();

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

  it("reuses the cached month range without refetching on remount", async () => {
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === thisMonth
          ? [{ id: 20, title: "Month kickoff", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: []
    }));

    const { unmount } = renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();
    const firstCount = api.fetchDay.mock.calls.length;
    expect(firstCount).toBeGreaterThanOrEqual(28);

    unmount();
    api.fetchDay.mockClear();

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();
    expect(api.fetchDay).not.toHaveBeenCalled();
  });

  it("opens the day schedule edit view when an in-month cell is clicked", async () => {
    const user = userEvent.setup();
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === thisMonth
          ? [{ id: 20, title: "Month kickoff", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: []
    }));

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();
    await user.click(screen.getByRole("gridcell", { name: `Open schedule for ${thisMonth}` }));
    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();
    expect(api.fetchDay).toHaveBeenCalledWith(thisMonth);
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
  });

  it("renders Google-imported entries with title, time, and color fill", async () => {
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === thisMonth
          ? [
              {
                id: 77,
                title: "Standup",
                starts_at: "10:00",
                ends_at: "10:30",
                category_color: "#5484ED",
                sync_origin: "google",
                google_event_id: "gcal_standup"
              }
            ]
          : [],
      notes: []
    }));

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Standup")).toBeInTheDocument();
    expect(screen.getByText("10:00am – 10:30am")).toBeInTheDocument();
    const entry = screen.getByText("Standup").closest("div");
    expect(entry).toHaveStyle({ background: expect.stringContaining("#5484ED") });
  });
});

describe("Monthly schedule view on a small screen", () => {
  beforeEach(() => {
    mockViewport(true);
    const { resetScheduleRangeCache } = require("../../api/scheduleRangeCache");
    resetScheduleRangeCache();
  });

  it("renders the full calendar grid with title-and-color activities", async () => {
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === thisMonth
          ? [
              {
                id: 77,
                title: "Standup",
                starts_at: "10:00",
                ends_at: "10:30",
                category: "work",
                category_color: "#5484ED"
              }
            ]
          : [],
      notes: []
    }));

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    const grid = await screen.findByRole("grid", { name: "Monthly schedule" });
    const dates = daysOfMonthGrid(thisMonth);
    expect(within(grid).getAllByRole("gridcell")).toHaveLength(dates.length);
    expect(dates.length % 7).toBe(0);
    expect(within(grid).getAllByRole("gridcell").map((cell) => cell.getAttribute("aria-label"))).toEqual(
      dates.map((date) => date.slice(0, 7) === thisMonth.slice(0, 7) ? `Open schedule for ${date}` : date)
    );
    expect(screen.getByText("Sun")).toBeInTheDocument();
    expect(screen.getByText("Sat")).toBeInTheDocument();
    expect(screen.queryByText("Nothing scheduled.")).not.toBeInTheDocument();
    expect(screen.getByText("Standup")).toBeInTheDocument();
    expect(screen.queryByText("10:00am – 10:30am")).not.toBeInTheDocument();
    expect(screen.queryByText("work")).not.toBeInTheDocument();
    const entry = screen.getByText("Standup");
    expect(entry).toHaveStyle({ background: expect.stringContaining("#5484ED") });
    expect(entry).toHaveAttribute("title", "Standup");
  });

  it("shows the first three activities in time order and counts the rest", async () => {
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items: date === thisMonth ? [
        { id: 1, title: "Dinner", starts_at: "19:00", ends_at: "20:00" },
        { id: 2, title: "Walk", starts_at: "08:00", ends_at: "09:00" },
        { id: 3, title: "Lunch", starts_at: "12:00", ends_at: "13:00" },
        { id: 4, title: "Exercise", starts_at: "10:00", ends_at: "11:00" }
      ] : [],
      notes: []
    }));

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    const cell = await screen.findByRole("gridcell", { name: `Open schedule for ${thisMonth}` });
    expect(cell).toHaveTextContent(/WalkExerciseLunch\+1 more/);
    expect(within(cell).queryByText("Dinner")).not.toBeInTheDocument();
    expect(within(cell).getByLabelText("1 more activity")).toBeInTheDocument();
  });

  it("opens the day schedule when a compact calendar cell is clicked", async () => {
    const user = userEvent.setup();
    const thisMonth = startOfMonth(localIsoDate());
    api.fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items:
        date === thisMonth
          ? [{ id: 20, title: "Month kickoff", starts_at: "08:00", ends_at: "08:30" }]
          : [],
      notes: []
    }));

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();
    await user.click(screen.getByRole("gridcell", { name: `Open schedule for ${thisMonth}` }));
    expect(await screen.findByText("Month kickoff")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("Monthly schedule today border", () => {
  beforeEach(() => {
    const { resetScheduleRangeCache } = require("../../api/scheduleRangeCache");
    resetScheduleRangeCache();
    api.fetchDay.mockImplementation(async (date) => ({ date, schedule_items: [], notes: [] }));
    jest.useFakeTimers({
      now: new Date(2026, 11, 31, 23, 30),
      doNotFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "setImmediate", "clearImmediate", "nextTick", "queueMicrotask"]
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it.each([false, true])("outlines only the local today's cell (compact: %s)", async (compact) => {
    mockViewport(compact);
    const user = userEvent.setup();
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/monthly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    const marked = () =>
      Array.from(screen.getByRole("grid", { name: "Monthly schedule" }).querySelectorAll('[aria-current="date"]'));
    const today = await screen.findByRole("gridcell", { name: "Open schedule for 2026-12-31" });
    expect(marked()).toEqual([today]);
    expect(today).toHaveStyle({ border: "2px solid #1B4332" });
    expect(screen.getByRole("gridcell", { name: "Open schedule for 2026-12-30" })).toHaveStyle({
      border: "1px solid #E8DCC8"
    });

    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByRole("gridcell", { name: "Open schedule for 2027-01-01" });
    expect(marked()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Previous" }));
    await user.click(screen.getByRole("button", { name: "Previous" }));
    await screen.findByRole("gridcell", { name: "Open schedule for 2026-11-01" });
    expect(marked()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Next" }));
    const again = await screen.findByRole("gridcell", { name: "Open schedule for 2026-12-31" });
    expect(marked()).toEqual([again]);
  });
});
