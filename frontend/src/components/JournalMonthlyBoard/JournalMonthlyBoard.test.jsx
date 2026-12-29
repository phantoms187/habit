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
  it("shows the day number and journal entry count in each month cell", async () => {
    const monthStart = startOfMonth(localIsoDate());
    const dates = daysOfMonth(monthStart);
    api.fetchJournalEntries.mockResolvedValue(
      ["Month opener", "Second", "Third"].map((title, id) => ({ id, date: dates[0], title, body: "" }))
    );

    renderWithTheme(
      <MemoryRouter>
        <JournalMonthlyBoard monthStart={monthStart} />
      </MemoryRouter>
    );

    const grid = await screen.findByRole("grid", { name: "Monthly journal" });
    const first = within(grid).getByRole("gridcell", { name: `Open journal for ${dates[0]}` });
    expect(await within(first).findByRole("img", { name: "3 journal entries" })).toHaveTextContent("3");
    expect(within(grid).getAllByText("—")).toHaveLength(dates.length - 1);
    expect(within(grid).queryByText("Month opener")).not.toBeInTheDocument();
    expect(within(grid).getAllByText("1").length).toBeGreaterThan(0);
  });
});
