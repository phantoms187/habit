import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import ScheduleList from "./ScheduleList";

describe("ScheduleList", () => {
  it("adds a schedule block", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<ScheduleList items={[]} onAdd={onAdd} onDelete={jest.fn()} />);

    await user.type(screen.getByLabelText("Event title"), "Garden");

    await user.click(screen.getByRole("button", { name: "Choose Event start time" }));
    const startPicker = screen.getByRole("listbox", { name: "Event start time" });
    await user.click(within(startPicker).getByRole("button", { name: "8" }));
    await user.click(within(startPicker).getByRole("button", { name: "00" }));
    await user.click(within(startPicker).getByRole("button", { name: "am" }));

    await user.click(screen.getByRole("button", { name: "Choose Event end time" }));
    const endPicker = screen.getByRole("listbox", { name: "Event end time" });
    await user.click(within(endPicker).getByRole("button", { name: "8" }));
    await user.click(within(endPicker).getByRole("button", { name: "30" }));
    await user.click(within(endPicker).getByRole("button", { name: "am" }));

    await user.click(screen.getByRole("button", { name: "Add event" }));

    expect(onAdd).toHaveBeenCalledWith({
      title: "Garden",
      starts_at: "08:00",
      ends_at: "08:30",
      description: ""
    });
  });
});
