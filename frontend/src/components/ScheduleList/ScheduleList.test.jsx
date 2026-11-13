import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import ScheduleList from "./ScheduleList";

describe("ScheduleList", () => {
  it("adds a schedule block", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<ScheduleList items={[]} onAdd={onAdd} onDelete={jest.fn()} />);

    await user.type(screen.getByLabelText("Block title"), "Garden");
    await user.type(screen.getByLabelText("Starts"), "08:00");
    await user.type(screen.getByLabelText("Ends"), "08:30");
    await user.click(screen.getByRole("button", { name: "Add block" }));

    expect(onAdd).toHaveBeenCalledWith({
      title: "Garden",
      starts_at: "08:00",
      ends_at: "08:30"
    });
  });
});
