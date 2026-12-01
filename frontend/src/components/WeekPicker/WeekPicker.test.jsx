import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import WeekPicker from "./WeekPicker";

describe("WeekPicker", () => {
  it("shows Week N over the Sun–Sat range with superscript ordinals and flips by week", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<WeekPicker weekStart="2026-11-22" onChange={onChange} />);

    expect(screen.getByText("Week 48")).toBeInTheDocument();
    const range = screen.getByText((_, node) => {
      if (!node) {
        return false;
      }
      return node.textContent === "Sun, Nov 22nd - Sat, Nov 28th, 2026";
    });
    expect(range).toBeInTheDocument();
    expect(range.querySelectorAll("sup")).toHaveLength(2);
    expect(range.querySelectorAll("sup")[0]).toHaveTextContent("nd");
    expect(range.querySelectorAll("sup")[1]).toHaveTextContent("th");

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-15");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-29");
  });

  it("opens a month calendar, highlights the week, and selects by clicking a day", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(
      <WeekPicker weekStart="2026-11-22" today="2026-11-25" onChange={onChange} />
    );

    await user.click(
      screen.getByRole("button", {
        name: "Choose week, currently Week 48: Sun, Nov 22nd - Sat, Nov 28th, 2026"
      })
    );

    expect(screen.getByRole("dialog", { name: "Choose a week" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Month" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Year" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous year" })).toBeInTheDocument();

    const selectedDays = screen.getAllByRole("button", { pressed: true });
    expect(selectedDays).toHaveLength(7);

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("December")).toBeInTheDocument();

    const weekButtons = screen.getAllByRole("button", {
      name: "Select week of December 6, 2026"
    });
    expect(weekButtons.length).toBeGreaterThanOrEqual(1);
    await user.hover(weekButtons[0]);
    expect(
      screen.getAllByRole("button", { name: "Select week of December 6, 2026" })
    ).toHaveLength(7);

    await user.click(weekButtons[0]);
    expect(onChange).toHaveBeenCalledWith("2026-12-06");
    expect(screen.queryByRole("dialog", { name: "Choose a week" })).not.toBeInTheDocument();
  });
});
