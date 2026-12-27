import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TimePicker from "./TimePicker";

describe("TimePicker", () => {
  it("renders the field picker in flow and closes it after an outside click", async () => {
    const user = userEvent.setup();
    const onOutside = jest.fn();
    renderWithTheme(
      <>
        <TimePicker id="start" label="Start" value="09:00" onChange={jest.fn()} />
        <button type="button" onClick={onOutside}>
          dogs
        </button>
      </>
    );

    await user.click(screen.getByRole("button", { name: "Choose Start" }));
    const picker = screen.getByRole("listbox", { name: "Start" });
    expect(picker).not.toHaveStyle({ position: "absolute" });

    const outside = screen.getByRole("button", { name: "dogs" });
    fireEvent.mouseDown(outside);
    expect(screen.getByRole("listbox", { name: "Start" })).toBeInTheDocument();

    await user.click(outside);
    expect(onOutside).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("listbox", { name: "Start" })).not.toBeInTheDocument();
  });

  it("closes an open picker when another picker's input is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <>
        <TimePicker id="start" label="Start" value="09:00" onChange={jest.fn()} />
        <TimePicker id="end" label="End" value="10:00" onChange={jest.fn()} />
      </>
    );

    await user.click(screen.getByRole("button", { name: "Choose Start" }));
    await user.click(screen.getByLabelText("End"));
    expect(screen.queryByRole("listbox", { name: "Start" })).not.toBeInTheDocument();
  });
});
