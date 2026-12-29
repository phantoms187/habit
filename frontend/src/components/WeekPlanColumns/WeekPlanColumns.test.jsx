import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import WeekPlanColumns from "./WeekPlanColumns";

const setup = (plans = {}) => {
  const onAdd = jest.fn();
  const onDelete = jest.fn();
  renderWithTheme(
    <WeekPlanColumns weekStart="2026-12-27" plans={plans} onAdd={onAdd} onDelete={onDelete} />
  );
  return { onAdd, onDelete, user: userEvent.setup() };
};

describe("WeekPlanColumns", () => {
  it("shows the four category columns in order", () => {
    setup({ work: [{ id: 1, title: "Finish proposal" }] });

    expect(
      screen.getByRole("heading", { name: "Things I do to make this week great" })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map((node) => node.textContent)).toEqual([
      "Personal",
      "Work",
      "Family",
      "Dogs"
    ]);
    expect(within(screen.getByRole("group", { name: "Work" })).getByText("Finish proposal")).toBeInTheDocument();
    expect(screen.getByText("No dogs plans yet.")).toBeInTheDocument();
  });

  it.each(["Personal", "Work", "Family", "Dogs"])("adds a %s plan", async (label) => {
    const { onAdd, user } = setup();

    await user.click(screen.getByRole("button", { name: `Add ${label}`, expanded: false }));
    await user.type(screen.getByLabelText(`${label} plan for this week`), "Show up{Enter}");

    expect(onAdd).toHaveBeenCalledWith(`plan_${label.toLowerCase()}`, "Show up");
  });

  it("removes a plan after confirmation", async () => {
    const plan = { id: 1, title: "Long walk" };
    const { onDelete, user } = setup({ dogs: [plan] });

    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));

    expect(onDelete).toHaveBeenCalledWith(plan);
  });
});
