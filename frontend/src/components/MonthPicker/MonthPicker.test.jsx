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
});
