import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import NoteList from "./NoteList";

describe("NoteList", () => {
  it("opens add form by default when empty and saves a note", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<NoteList notes={[]} onAdd={onAdd} onDelete={jest.fn()} />);

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Title"), "Garden");
    await user.type(screen.getByLabelText("Note"), "The rosemary took.");
    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(onAdd).toHaveBeenCalledWith({ title: "Garden", body: "The rosemary took." });
  });
});
