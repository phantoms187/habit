import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TextInput from "./TextInput";

describe("TextInput", () => {
  it("associates the label with the input", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderWithTheme(
      <TextInput id="todo-title" label="Todo" value="" onChange={onChange} />
    );

    await user.type(screen.getByLabelText("Todo"), "Stretch");
    expect(onChange).toHaveBeenCalled();
  });
});
