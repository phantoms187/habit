import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import DayPicker from "./DayPicker";
import WeekPicker from "../WeekPicker";
import MonthPicker from "../MonthPicker";

describe("Header date navigation", () => {
  const pickers = [
    ["daily", DayPicker, { date: "2026-12-25", today: "2026-12-25" }],
    ["weekly", WeekPicker, { weekStart: "2026-12-20" }],
    ["monthly", MonthPicker, { monthStart: "2026-12-01" }]
  ];

  it.each(pickers)("applies the same spacing and button/icon sizes to the %s header", (_, Picker, props) => {
    renderWithTheme(<Picker {...props} variant="header" onChange={jest.fn()} />);

    const prev = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });

    expect(prev.parentElement).toHaveStyle({ gap: "20px" });
    expect(next.parentElement).toBe(prev.parentElement);

    for (const button of [prev, next]) {
      expect(button).toHaveStyle({
        width: "1.68rem",
        height: "1.68rem",
        minWidth: "1.68rem",
        minHeight: "1.68rem",
        alignItems: "center",
        justifyContent: "center",
        padding: "0px"
      });
      expect(button.querySelector("svg")).toHaveStyle({
        width: "1.15rem",
        height: "1.15rem",
        flexShrink: "0"
      });
    }
  });

  it.each(pickers)("sets the %s header date in Nunito", (view, Picker, props) => {
    renderWithTheme(<Picker {...props} variant="header" onChange={jest.fn()} />);

    const label = screen.getByLabelText(/^Choose/);
    const lines = view === "monthly" ? [label] : [...label.children];
    expect(lines.length).toBeGreaterThan(0);
    lines.forEach((line) => expect(getComputedStyle(line).fontFamily).toContain("Nunito"));
  });

  it.each(pickers)("preserves the compact spacing of the %s non-header picker", (_, Picker, props) => {
    renderWithTheme(<Picker {...props} onChange={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Previous" }).parentElement).toHaveStyle({
      gap: "0.25rem"
    });
  });
});
