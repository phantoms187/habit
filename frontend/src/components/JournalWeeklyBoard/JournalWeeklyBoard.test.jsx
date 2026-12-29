import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { daysOfWeekSunday, formatLocalIsoDate, startOfWeekSunday, localIsoDate } from "../../utils/localDate";
import JournalWeeklyBoard from "./JournalWeeklyBoard";
import * as api from "../../api/client";

jest.mock("../../api/client");

describe("JournalWeeklyBoard", () => {
  it("centers each day's journal title under the schedule-style date", async () => {
    const weekStart = startOfWeekSunday(localIsoDate());
    api.fetchJournalEntries.mockResolvedValue(
      daysOfWeekSunday(weekStart).map((date, index) => ({
        date,
        title: index === 0 ? "Sunday pages" : "",
        body: ""
      }))
    );

    renderWithTheme(
      <MemoryRouter>
        <JournalWeeklyBoard weekStart={weekStart} />
      </MemoryRouter>
    );

    expect(await screen.findByText("Sunday pages")).toBeInTheDocument();
    daysOfWeekSunday(weekStart).forEach((iso) => {
      expect(
        screen.getByText(formatLocalIsoDate(iso, { weekday: "short", month: "short", day: "numeric" }))
      ).toBeInTheDocument();
    });
  });
});
