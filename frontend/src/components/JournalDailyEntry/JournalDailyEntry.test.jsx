import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import { formatLocalIsoDate } from "../../utils/localDate";
import JournalDailyEntry from "./JournalDailyEntry";

describe("JournalDailyEntry", () => {
  it("shows the day, existing title and body, and saves edits", async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    renderWithTheme(
      <JournalDailyEntry
        date="2026-12-28"
        entry={{ title: "Quiet morning", body: "Tea and a walk." }}
        onSave={onSave}
      />
    );

    expect(
      screen.getByText(formatLocalIsoDate("2026-12-28", { weekday: "short", month: "short", day: "numeric" }))
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toHaveValue("Quiet morning");
    expect(screen.getByLabelText("Entry")).toHaveValue("Tea and a walk.");

    const header = screen.getByRole("heading", { level: 2 }).parentElement;
    const save = screen.getByRole("button", { name: "Save" });
    expect(header).toContainElement(save);
    expect(save.form).toBe(screen.getByLabelText("Title").form);

    await user.clear(screen.getByLabelText("Entry"));
    await user.type(screen.getByLabelText("Entry"), "A long walk.");
    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "Slow morning");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith({ title: "Slow morning", body: "A long walk." });
  });

  it("disables Save while an entry is saving", () => {
    renderWithTheme(
      <JournalDailyEntry date="2026-12-28" entry={{ title: "", body: "" }} saving onSave={jest.fn()} />
    );

    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  });
});
