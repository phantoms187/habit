import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import JournalEntryCount from "./JournalEntryCount";

describe("JournalEntryCount", () => {
  it("shows the number of entries", () => {
    renderWithTheme(<JournalEntryCount count={3} />);
    expect(screen.getByLabelText("3 journal entries")).toHaveTextContent("3");
  });

  it("shows a dash for no entries", () => {
    renderWithTheme(<JournalEntryCount count={0} compact />);
    expect(screen.getByLabelText("No journal entries")).toHaveTextContent("—");
  });
});
