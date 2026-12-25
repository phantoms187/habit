import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import MonthPicker from "./MonthPicker";

describe("MonthPicker", () => {
  it("shows the month label and flips by month", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<MonthPicker monthStart="2026-11-01" onChange={onChange} />);

    expect(screen.getByText("Nov 2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-10-01");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-12-01");
  });

  it("shows only the full month name in the header while keeping the year accessible", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(
      <MonthPicker monthStart="2026-12-01" onChange={onChange} variant="header" />
    );

    const label = screen.getByRole("button", { name: "Choose month, currently December 2026" });
    expect(label).toHaveTextContent(/^December$/);
    expect(screen.queryByText("Dec 2026")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2027-01-01");

    await user.click(label);
    expect(screen.getByRole("dialog", { name: "Choose a month" })).toBeInTheDocument();
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  it("opens a month-and-year picker without day cells", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<MonthPicker monthStart="2026-11-01" onChange={onChange} />);

    await user.click(
      screen.getByRole("button", { name: "Choose month, currently Nov 2026" })
    );

    expect(screen.getByRole("dialog", { name: "Choose a month" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous year" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Fri,/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next year" }));
    expect(screen.getByText("2027")).toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "Mar 2027" }));
    expect(onChange).toHaveBeenCalledWith("2027-03-01");
    expect(screen.queryByRole("dialog", { name: "Choose a month" })).not.toBeInTheDocument();
  });
});
