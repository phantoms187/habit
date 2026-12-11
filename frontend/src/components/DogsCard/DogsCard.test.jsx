import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import DogsCard from "./DogsCard";

describe("DogsCard", () => {
  it("lists activity titles", async () => {
    const storage = {
      load: () => [
        { id: "1", title: "Morning walk" },
        { id: "2", title: "Fetch" }
      ],
      save: jest.fn((entries) => entries)
    };

    renderWithTheme(<DogsCard storage={storage} />);

    expect(await screen.findByText("Morning walk")).toBeInTheDocument();
    expect(screen.getByText("Fetch")).toBeInTheDocument();
    expect(screen.getByText("Dogs")).toBeInTheDocument();
    expect(screen.getByText("Add activity")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Morning walk" })).toBeInTheDocument();
  });

  it("adds an activity and persists through storage.save", async () => {
    const user = userEvent.setup();
    let saved = [];
    const storage = {
      load: () => saved,
      save: jest.fn((entries) => {
        saved = entries;
        return entries;
      })
    };

    renderWithTheme(<DogsCard storage={storage} empty="" />);

    await user.click(screen.getByText("Add activity"));
    await user.type(screen.getByLabelText("Dog activity title"), "Park run");
    await user.click(screen.getByRole("button", { name: "Save activity" }));

    await waitFor(() => {
      expect(storage.save).toHaveBeenCalled();
    });
    expect(await screen.findByText("Park run")).toBeInTheDocument();
  });

  it("edits and removes an existing activity inline", async () => {
    const user = userEvent.setup();
    let saved = [{ id: "1", title: "Morning walk" }];
    const storage = {
      load: () => saved,
      save: jest.fn((entries) => {
        saved = entries;
        return entries;
      })
    };

    renderWithTheme(<DogsCard storage={storage} empty="" />);

    expect(await screen.findByText("Morning walk")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const titleInput = screen.getByLabelText("Dog activity title");
    await user.clear(titleInput);
    await user.type(titleInput, "Evening walk");
    await user.click(screen.getByRole("button", { name: "Save activity" }));

    expect(await screen.findByText("Evening walk")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove Evening walk" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(screen.queryByText("Evening walk")).not.toBeInTheDocument();
    });
  });
});
