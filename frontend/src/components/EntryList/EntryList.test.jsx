import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import EntryList from "./EntryList";

const baseProps = {
  id: "priority",
  title: "Priorities",
  empty: "No priorities yet.",
  fieldLabel: "New priority",
  addLabel: "Add Priority",
  placeholder: "What's happening",
  onDelete: jest.fn()
};

describe("EntryList", () => {
  it("keeps the add panel closed when empty until Add Priority is clicked", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<EntryList {...baseProps} items={[]} onAdd={onAdd} />);

    expect(screen.getByText("No priorities yet.")).toBeInTheDocument();
    const addToggle = screen.getByRole("button", { name: "Add Priority", expanded: false });
    expect(screen.getByLabelText("New priority")).toHaveAttribute("tabIndex", "-1");
    expect(screen.getByLabelText("New priority")).not.toHaveFocus();

    await user.click(addToggle);

    const input = screen.getByLabelText("New priority");
    expect(screen.getByRole("button", { name: "close", expanded: true })).toBeInTheDocument();
    expect(input).toHaveFocus();
    await user.type(input, "Ship the fix");
    await user.click(screen.getByRole("button", { name: "Save New priority" }));

    expect(onAdd).toHaveBeenCalledWith("Ship the fix");
    expect(screen.getByRole("button", { name: "Add Priority", expanded: false })).toBeInTheDocument();
    expect(screen.getByLabelText("New priority")).not.toHaveFocus();
  });

  it("styles exercise entries like health category schedule items", () => {
    renderWithTheme(
      <EntryList
        {...baseProps}
        id="exercise"
        title="Exercise"
        empty="No exercise chosen yet."
        fieldLabel="Exercise for the day"
        addLabel="Add Exercise"
        items={[{ id: 7, title: "Stretch" }]}
        onAdd={jest.fn()}
      />
    );

    const entry = screen.getByTestId("exercise-entry");
    expect(entry).toHaveAttribute("data-entry-style", "health");
    expect(screen.getByText("Stretch")).toBeInTheDocument();
    expect(screen.getByText("exercise")).toBeInTheDocument();
  });

  it("places the add form above existing items", () => {
    renderWithTheme(
      <EntryList {...baseProps} items={[{ id: 1, title: "Existing" }]} onAdd={jest.fn()} />
    );

    const form = screen.getByLabelText("New priority").closest("form");
    const item = screen.getByText("Existing");
    expect(form.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
