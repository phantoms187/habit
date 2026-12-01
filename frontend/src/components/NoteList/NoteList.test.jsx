import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import NoteList from "./NoteList";

describe("NoteList", () => {
  it("keeps the add panel closed when empty until Add Note is clicked", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<NoteList notes={[]} onAdd={onAdd} onDelete={jest.fn()} />);

    expect(screen.getByText("No notes yet. Capture something small.")).toBeInTheDocument();
    const addToggle = screen.getByRole("button", { name: "Add Note", expanded: false });
    expect(screen.getByLabelText("Title")).toHaveAttribute("tabIndex", "-1");
    expect(screen.getByLabelText("Title")).not.toHaveFocus();

    await user.click(addToggle);

    expect(screen.getByRole("button", { name: "close", expanded: true })).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Title"), "Garden");
    await user.type(screen.getByLabelText("Note"), "The rosemary took.");
    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(onAdd).toHaveBeenCalledWith({ title: "Garden", body: "The rosemary took." });
    expect(screen.getByRole("button", { name: "Add Note", expanded: false })).toBeInTheDocument();
  });
});
