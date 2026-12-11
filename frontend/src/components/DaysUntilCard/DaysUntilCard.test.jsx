import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import DaysUntilCard from "./DaysUntilCard";

describe("DaysUntilCard", () => {
  it("shows Title — N days until for each entry including negatives", async () => {
    const storage = {
      load: () => [
        { id: "1", title: "Birthday", date: "2026-12-21" },
        { id: "2", title: "Trip", date: "2026-12-08" }
      ],
      save: jest.fn((entries) => entries)
    };

    renderWithTheme(<DaysUntilCard fromDate="2026-12-09" storage={storage} />);

    expect(await screen.findByText("Birthday — 12 days until")).toBeInTheDocument();
    expect(screen.getByText("Trip — -1 days until")).toBeInTheDocument();
    expect(screen.getByText("Add countdown")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Remove Birthday" })).toBeInTheDocument();
  });

  it("adds an entry and persists through storage.save", async () => {
    const user = userEvent.setup();
    let saved = [];
    const storage = {
      load: () => saved,
      save: jest.fn((entries) => {
        saved = entries;
        return entries;
      })
    };

    renderWithTheme(
      <DaysUntilCard fromDate="2026-12-09" storage={storage} empty="" />
    );

    await user.click(screen.getByText("Add countdown"));
    await user.type(screen.getByLabelText("Countdown title"), "Launch");
    const dateInput = screen.getByLabelText("Countdown date");
    await user.clear(dateInput);
    await user.type(dateInput, "2026-12-19");
    await user.click(screen.getByRole("button", { name: "Save countdown" }));

    await waitFor(() => {
      expect(storage.save).toHaveBeenCalled();
    });
    expect(await screen.findByText("Launch — 10 days until")).toBeInTheDocument();
  });

  it("edits and removes an existing entry inline", async () => {
    const user = userEvent.setup();
    let saved = [{ id: "1", title: "Birthday", date: "2026-12-21" }];
    const storage = {
      load: () => saved,
      save: jest.fn((entries) => {
        saved = entries;
        return entries;
      })
    };

    renderWithTheme(
      <DaysUntilCard fromDate="2026-12-09" storage={storage} empty="" />
    );

    expect(await screen.findByText("Birthday — 12 days until")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const titleInput = screen.getByLabelText("Countdown title");
    await user.clear(titleInput);
    await user.type(titleInput, "Party");
    const dateInput = screen.getByLabelText("Countdown date");
    await user.clear(dateInput);
    await user.type(dateInput, "2026-12-11");
    await user.click(screen.getByRole("button", { name: "Save countdown" }));

    expect(await screen.findByText("Party — 2 days until")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove Party" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(screen.queryByText(/Party —/)).not.toBeInTheDocument();
    });
  });
});
