import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import { formatLocalIsoDate } from "../../utils/localDate";
import JournalDailyEntry from "./JournalDailyEntry";

const morning = { id: 1, title: "Quiet morning", body: "Tea and a walk." };
const evening = { id: 2, title: "", body: "Read a chapter." };

const setup = (props = {}) => {
  const handlers = { onEdit: jest.fn(), onCancel: jest.fn(), onSave: jest.fn() };
  renderWithTheme(
    <JournalDailyEntry date="2026-12-28" entries={[morning, evening]} {...handlers} {...props} />
  );
  return handlers;
};

describe("JournalDailyEntry", () => {
  it("shows saved entries read-only with edit and new entry actions", async () => {
    const user = userEvent.setup();
    const { onEdit } = setup();

    expect(
      screen.getByRole("heading", {
        name: formatLocalIsoDate("2026-12-28", { weekday: "short", month: "short", day: "numeric" })
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Quiet morning" })).toHaveTextContent("Tea and a walk.");
    expect(screen.getByRole("article", { name: "Untitled" })).toHaveTextContent("Read a chapter.");
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit Quiet morning" }));
    expect(onEdit).toHaveBeenLastCalledWith(morning);
    await user.click(screen.getByRole("button", { name: "New entry" }));
    expect(onEdit).toHaveBeenLastCalledWith(null);
  });

  it("shows an empty state", () => {
    setup({ entries: [] });
    expect(screen.getByText("No journal entries for this day yet.")).toBeInTheDocument();
  });

  it("edits an entry with Save in the header", async () => {
    const user = userEvent.setup();
    const { onSave, onCancel } = setup({ editing: { entry: morning } });

    const save = screen.getByRole("button", { name: "Save" });
    expect(screen.getByRole("heading", { level: 2 }).parentElement).toContainElement(save);
    expect(save.form).toBe(screen.getByLabelText("Title").form);

    await user.clear(screen.getByLabelText("Entry"));
    await user.type(screen.getByLabelText("Entry"), "A long walk.");
    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Slow morning");
    await user.click(save);
    expect(onSave).toHaveBeenCalledWith({ title: "Slow morning", body: "A long walk." });

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalled();
  });

  it("disables Save for a blank new entry", () => {
    setup({ editing: { entry: null } });
    expect(screen.getByLabelText("Title")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("disables Save while an entry is saving", () => {
    setup({ editing: { entry: morning }, saving: true });
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  });
});
