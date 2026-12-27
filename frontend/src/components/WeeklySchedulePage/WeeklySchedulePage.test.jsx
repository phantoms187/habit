import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("reserves the top right quarter of weekly event cards for edit and delete", async () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/weekly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    const edit = await screen.findByRole("button", { name: "Edit Week walk" });
    expect(edit.parentElement.parentElement).toContainElement(screen.getByText("Week walk"));
    const css = Array.from(document.querySelectorAll("style[data-styled]"))
      .map((style) => style.textContent)
      .join("");
    expect(css).toContain("grid-template-columns:minmax(0,3fr) minmax(0,1fr)");
  });

  it("edits a weekly event with a duration", async () => {
    const user = userEvent.setup();
    api.updateScheduleItem.mockResolvedValue({});
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/weekly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(await screen.findByRole("button", { name: "Edit Week walk" }));
    await user.type(screen.getByLabelText("Duration"), "1 hr");
    expect(screen.getByLabelText("Event end time")).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(api.updateScheduleItem).toHaveBeenCalledWith(
        20,
        expect.objectContaining({ starts_at: "08:00", ends_at: "09:00" })
      )
    );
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

  describe("opening a day", () => {
    const thisWeek = startOfWeekSunday(localIsoDate());
    const originalMatchMedia = window.matchMedia;

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    const renderWeek = async () => {
      renderWithTheme(
        <MemoryRouter initialEntries={["/schedule/weekly"]}>
          <Routes>
            <Route path="/schedule/:view" element={<SchedulePage />} />
          </Routes>
        </MemoryRouter>
      );
      await screen.findByText("Week walk");
      return screen.getByRole("region", { name: `Open schedule for ${thisWeek}` });
    };

    const expectView = (name) =>
      expect(screen.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");

    it("opens the daily schedule from a day card's empty space", async () => {
      const user = userEvent.setup();
      await renderWeek();
      const tuesday = daysOfWeekSunday(thisWeek)[2];
      const card = screen.getByRole("region", { name: `Open schedule for ${tuesday}` });
      api.fetchDay.mockClear();

      await user.click(within(card).getByText("Nothing scheduled."));

      expectView("Daily");
      await waitFor(() => expect(api.fetchDay).toHaveBeenCalledWith(tuesday));
      expect(
        screen.getByText(
          formatLocalIsoDate(tuesday, { weekday: "short", month: "short", day: "numeric" })
        )
      ).toBeInTheDocument();
      expect(screen.queryByLabelText(`Open schedule for ${tuesday}`)).not.toBeInTheDocument();
    });

    it.each(["{Enter}", " "])("opens the daily schedule with %j on a focused day card", async (key) => {
      const user = userEvent.setup();
      const card = await renderWeek();
      card.focus();
      await user.keyboard(key);
      expectView("Daily");
    });

    it("keeps desktop event details, edit and delete on the weekly view", async () => {
      const user = userEvent.setup();
      const card = await renderWeek();

      await user.click(within(card).getByText("dogs"));
      expectView("Weekly");

      await user.click(within(card).getByRole("button", { name: "Week walk" }));
      await user.click(screen.getByRole("dialog", { name: "Week walk description" }));
      expectView("Weekly");

      await user.click(within(card).getByRole("button", { name: "Edit Week walk" }));
      const title = screen.getByLabelText("Event title");
      await user.type(title, " again");
      await user.click(screen.getByText("Category"));
      await user.click(card);
      expectView("Weekly");
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      expectView("Weekly");

      await user.click(within(card).getByRole("button", { name: "Remove Week walk" }));
      const dialog = screen.getByRole("alertdialog");
      await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
      expectView("Weekly");

      await user.click(within(card).getByRole("button", { name: "Remove Week walk" }));
      await user.click(screen.getByRole("alertdialog").parentElement);
      expectView("Weekly");
    });

    it("keeps mobile event details and actions on the weekly view", async () => {
      window.matchMedia = jest.fn().mockImplementation((query) => ({
        matches: query.includes("max-width"),
        media: query,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn()
      }));
      const user = userEvent.setup();
      const card = await renderWeek();

      await user.click(within(card).getByRole("button", { name: "Week walk" }));
      const details = screen.getByRole("dialog", { name: "Week walk details" });
      await user.click(within(details).getByText("No description yet."));
      expectView("Weekly");

      await user.click(within(details).getByRole("button", { name: "Delete Week walk" }));
      await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancel" }));
      expectView("Weekly");

      await user.click(within(details).getByRole("button", { name: "Edit Week walk" }));
      await user.click(screen.getByRole("button", { name: "Save" }));
      expectView("Weekly");
    });
  });
});

describe("Weekly schedule today border", () => {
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

  it("outlines only the local today's card with a 2px forest border", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule/weekly"]}>
        <Routes>
          <Route path="/schedule/:view" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => expect(api.fetchDay).toHaveBeenCalledWith("2026-12-31"));
    const board = screen.getByLabelText("Weekly schedule");
    const marked = () => Array.from(board.querySelectorAll('[aria-current="date"]'));
    const today = screen.getByLabelText("Open schedule for 2026-12-31");
    expect(marked()).toEqual([today]);
    expect(today).toHaveStyle({ border: "2px solid #1B4332" });
    expect(screen.getByLabelText("Open schedule for 2026-12-30")).toHaveStyle({
      border: "1px solid #E8DCC8"
    });

    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByLabelText("Open schedule for 2027-01-03");
    expect(marked()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Previous" }));
    await user.click(screen.getByRole("button", { name: "Previous" }));
    await screen.findByLabelText("Open schedule for 2026-12-20");
    expect(marked()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(marked()).toEqual([await screen.findByLabelText("Open schedule for 2026-12-31")]);
  });
});
