import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import NoteList from "./NoteList";

describe("NoteList", () => {
  it("saves a note with title and body", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<NoteList notes={[]} onAdd={onAdd} onDelete={jest.fn()} />);

    await user.click(screen.getByRole("button", { name: "Add Note" }));
    await user.type(screen.getByLabelText("Title"), "Garden");
    await user.type(screen.getByLabelText("Note"), "The rosemary took.");
    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(onAdd).toHaveBeenCalledWith({ title: "Garden", body: "The rosemary took." });
  });
});
