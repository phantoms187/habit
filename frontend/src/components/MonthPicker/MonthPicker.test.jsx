import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import MonthPicker from "./MonthPicker";

describe("MonthPicker", () => {
  it("shows the month label and flips by month", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<MonthPicker monthStart="2026-11-01" onChange={onChange} />);

    expect(screen.getByText("November 2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-10-01");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-12-01");
  });

  it("opens a month-and-year picker without day cells", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<MonthPicker monthStart="2026-11-01" onChange={onChange} />);

    await user.click(
      screen.getByRole("button", { name: "Choose month, currently November 2026" })
    );

    expect(screen.getByRole("dialog", { name: "Choose a month" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous year" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Friday,/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next year" }));
    expect(screen.getByText("2027")).toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "March 2027" }));
    expect(onChange).toHaveBeenCalledWith("2027-03-01");
    expect(screen.queryByRole("dialog", { name: "Choose a month" })).not.toBeInTheDocument();
  });
});
