import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import WeekPicker from "./WeekPicker";

describe("WeekPicker", () => {
  it("shows the Sun–Sat week label and flips by week", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<WeekPicker weekStart="2026-11-22" onChange={onChange} />);

    expect(
      screen.getByText("Week 48: Sunday, November 22nd to Saturday, November 28th")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-15");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-29");
  });
});
