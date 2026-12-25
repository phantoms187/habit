import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { localIsoDate, startOfMonth } from "../../utils/localDate";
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

describe("Monthly schedule view", () => {
  beforeEach(() => {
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
      wake_at: "07:11",
      bed_at: "00:11",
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
