import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import DayPicker from "./DayPicker";

describe("DayPicker", () => {
  it("moves to the previous and next day", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderWithTheme(
      <DayPicker date="2026-11-13" today="2026-11-13" onChange={onChange} />
    );

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-12");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-14");
  });

  it("opens a month calendar and selects a day", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderWithTheme(
      <DayPicker date="2026-11-13" today="2026-11-13" onChange={onChange} />
    );

    expect(screen.getByText("Friday")).toBeInTheDocument();
    expect(screen.getByText("Nov 13")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Choose date, currently Friday, Nov 13, 2026/i })
    );

    expect(screen.getByRole("dialog", { name: "Choose a date" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Month" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Year" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous year" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("Dec")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next year" }));
    expect(screen.getByText("2027")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Friday, Dec 3, 2027/i })
    );
    expect(onChange).toHaveBeenCalledWith("2027-12-03");
    expect(screen.queryByRole("dialog", { name: "Choose a date" })).not.toBeInTheDocument();
  });
});
