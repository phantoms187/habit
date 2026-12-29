import { screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { daysOfMonth, startOfMonth, localIsoDate } from "../../utils/localDate";
import JournalMonthlyBoard from "./JournalMonthlyBoard";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("../../hooks/useIsMobileViewport", () => ({
  useIsMobileViewport: () => false
}));

describe("JournalMonthlyBoard", () => {
  it("shows the day number and centered journal title in each month cell", async () => {
    const monthStart = startOfMonth(localIsoDate());
    const dates = daysOfMonth(monthStart);
    api.fetchJournalEntries.mockResolvedValue(
      dates.map((date, index) => ({
        date,
        title: index === 0 ? "Month opener" : "",
        body: ""
      }))
    );

    renderWithTheme(
      <MemoryRouter>
        <JournalMonthlyBoard monthStart={monthStart} />
      </MemoryRouter>
    );

    const grid = await screen.findByRole("grid", { name: "Monthly journal" });
    expect(within(grid).getByText("Month opener")).toBeInTheDocument();
    expect(within(grid).getAllByText("1").length).toBeGreaterThan(0);
  });
});
