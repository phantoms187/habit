import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TimesThisMonthCard from "./TimesThisMonthCard";

describe("TimesThisMonthCard", () => {
  it("shows each title beside its monthly count with arrow controls", async () => {
    const storage = {
      load: () => [
        { id: "1", title: "Gym", count: 3 },
        { id: "2", title: "Read", count: 0 }
      ],
      save: jest.fn((entries) => entries)
    };

    renderWithTheme(<TimesThisMonthCard fromDate="2026-12-09" storage={storage} />);

    expect(await screen.findByText("Gym")).toBeInTheDocument();
    expect(screen.getByText("Read")).toBeInTheDocument();
    expect(screen.getByLabelText("Gym: 3 this month")).toHaveTextContent("3");
    expect(screen.getByLabelText("Read: 0 this month")).toHaveTextContent("0");
    expect(screen.getByRole("button", { name: /Decrease Gym/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Decrease Read/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Increase Gym/ })).toBeEnabled();
    expect(screen.getByText("Add tracker")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Gym" })).toBeInTheDocument();
  });

  it("increments and decrements via arrows in display mode and floors at 0", async () => {
    const user = userEvent.setup();
    let saved = [{ id: "1", title: "Gym", count: 1 }];
    const storage = {
      load: () => saved,
      save: jest.fn((entries) => {
        saved = entries;
        return entries;
      })
    };

    renderWithTheme(<TimesThisMonthCard fromDate="2026-12-09" storage={storage} />);

    await user.click(await screen.findByRole("button", { name: /Increase Gym \(1 this month\)/ }));
    await waitFor(() => {
      expect(storage.save).toHaveBeenCalled();
    });
    expect(await screen.findByLabelText("Gym: 2 this month")).toHaveTextContent("2");

    await user.click(screen.getByRole("button", { name: /Decrease Gym \(2 this month\)/ }));
    expect(await screen.findByLabelText("Gym: 1 this month")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /Decrease Gym \(1 this month\)/ }));
    expect(await screen.findByLabelText("Gym: 0 this month")).toHaveTextContent("0");
    expect(screen.getByRole("button", { name: /Decrease Gym \(0 this month\)/ })).toBeDisabled();
  });

  it("adds an entry with title only and persists through storage.save", async () => {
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
      <TimesThisMonthCard fromDate="2026-12-09" storage={storage} empty="" />
    );

    await user.click(screen.getByText("Add tracker"));
    await user.type(screen.getByLabelText("Tracker title"), "Meditate");
    await user.click(screen.getByRole("button", { name: "Save tracker" }));

    await waitFor(() => {
      expect(storage.save).toHaveBeenCalled();
    });
    expect(await screen.findByText("Meditate")).toBeInTheDocument();
    expect(screen.getByLabelText("Meditate: 0 this month")).toHaveTextContent("0");
  });

  it("edits and removes an existing entry inline", async () => {
    const user = userEvent.setup();
    let saved = [{ id: "1", title: "Gym", count: 4 }];
    const storage = {
      load: () => saved,
      save: jest.fn((entries) => {
        saved = entries;
        return entries;
      })
    };

    renderWithTheme(
      <TimesThisMonthCard fromDate="2026-12-09" storage={storage} empty="" />
    );

    expect(await screen.findByText("Gym")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const titleInput = screen.getByLabelText("Tracker title");
    await user.clear(titleInput);
    await user.type(titleInput, "Lift");
    await user.click(screen.getByRole("button", { name: "Save tracker" }));

    expect(await screen.findByText("Lift")).toBeInTheDocument();
    expect(screen.getByLabelText("Lift: 4 this month")).toHaveTextContent("4");

    await user.click(screen.getByRole("button", { name: "Remove Lift" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(screen.queryByText("Lift")).not.toBeInTheDocument();
    });
  });
});
