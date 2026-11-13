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
});
