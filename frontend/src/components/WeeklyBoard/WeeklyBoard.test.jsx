import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as api from "../../api/client";
import { renderWithTheme } from "../../test-utils";
import WeeklyBoard, { LastWeekReview } from "./WeeklyBoard";

jest.mock("../../api/client");

const weekStart = "2026-12-27";
const payload = {
  id: 1,
  week_start: weekStart,
  big_wins: [{ id: 10, kind: "big_win", title: "Ran 5k", position: 0 }],
  improvements: [{ id: 20, kind: "improvement", title: "Stretch", position: 0 }]
};

describe("WeeklyBoard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.fetchWeek.mockResolvedValue(payload);
  });

  it("loads the selected week's review items", async () => {
    renderWithTheme(<WeeklyBoard weekStart={weekStart} />);

    expect(await screen.findByText("Ran 5k")).toBeInTheDocument();
    expect(screen.getByText("Stretch")).toBeInTheDocument();
    expect(api.fetchWeek).toHaveBeenCalledWith(weekStart);
  });

  it("saves new entries for the selected week and reloads", async () => {
    const user = userEvent.setup();
    renderWithTheme(<WeeklyBoard weekStart={weekStart} />);
    await screen.findByText("Ran 5k");

    api.fetchWeek.mockResolvedValue({
      ...payload,
      improvements: [{ id: 21, kind: "improvement", title: "Sleep earlier" }, ...payload.improvements]
    });
    await user.click(screen.getByRole("button", { name: "Add Improvement", expanded: false }));
    await user.type(screen.getByLabelText("Improvement for this week"), "Sleep earlier{Enter}");

    expect(api.createWeekReviewItem).toHaveBeenCalledWith(weekStart, {
      kind: "improvement",
      title: "Sleep earlier"
    });
    expect(await screen.findByText("Sleep earlier")).toBeInTheDocument();
  });

  it("deletes a confirmed entry", async () => {
    const user = userEvent.setup();
    renderWithTheme(<WeeklyBoard weekStart={weekStart} />);
    await screen.findByText("Ran 5k");

    await user.click(screen.getAllByRole("button", { name: "Remove" })[0]);
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(api.deleteWeekReviewItem).toHaveBeenCalledWith(10));
  });

  it("shows planning below the review and saves plans for the selected week", async () => {
    const user = userEvent.setup();
    api.fetchWeek.mockResolvedValue({
      ...payload,
      plans: { personal: [], work: [{ id: 30, kind: "plan_work", title: "Ship v2" }], family: [], dogs: [] }
    });
    renderWithTheme(<WeeklyBoard weekStart={weekStart} />);

    expect(await screen.findByText("Ship v2")).toBeInTheDocument();
    const review = screen.getByRole("region", { name: "Review of last week" });
    const planning = screen.getByRole("region", { name: "Planning upcoming week" });
    expect(review.compareDocumentPosition(planning) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(planning).getByText(/27 – .*2/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Family", expanded: false }));
    await user.type(screen.getByLabelText("Family plan for this week"), "Game night{Enter}");

    expect(api.createWeekReviewItem).toHaveBeenCalledWith(weekStart, {
      kind: "plan_family",
      title: "Game night"
    });
  });

  it("shows API errors", async () => {
    api.fetchWeek.mockRejectedValue(new Error("Request failed (500)"));
    renderWithTheme(<WeeklyBoard weekStart={weekStart} />);

    expect(await screen.findByText("Request failed (500)")).toBeInTheDocument();
  });
});

const setup = (props = {}) => {
  const onAdd = jest.fn();
  const onDelete = jest.fn();
  renderWithTheme(
    <LastWeekReview
      weekStart="2026-12-27"
      bigWins={[]}
      improvements={[]}
      onAdd={onAdd}
      onDelete={onDelete}
      {...props}
    />
  );
  return { onAdd, onDelete, user: userEvent.setup() };
};

describe("LastWeekReview", () => {
  it("shows both review cards and the previous week's range", () => {
    setup();

    expect(screen.getByRole("region", { name: "Review of last week" })).toBeInTheDocument();
    expect(screen.getByText("Big wins")).toBeInTheDocument();
    expect(screen.getByText("How I'll improve")).toBeInTheDocument();
    expect(screen.getByText("No big wins yet.")).toBeInTheDocument();
    expect(screen.getByText("No improvements yet.")).toBeInTheDocument();
    expect(screen.getByText(/20 – .*26/)).toBeInTheDocument();
  });

  it("adds entries under the matching kind", async () => {
    const { onAdd, user } = setup();

    await user.click(screen.getByRole("button", { name: "Add Win", expanded: false }));
    await user.type(screen.getByLabelText("Big win from last week"), "  Ran 5k  {Enter}");
    expect(onAdd).toHaveBeenCalledWith("big_win", "Ran 5k");

    await user.click(screen.getByRole("button", { name: "Add Improvement", expanded: false }));
    await user.type(screen.getByLabelText("Improvement for this week"), "Stretch");
    await user.click(screen.getByRole("button", { name: "Save Improvement for this week" }));
    expect(onAdd).toHaveBeenCalledWith("improvement", "Stretch");
  });

  it("removes an entry after confirmation", async () => {
    const win = { id: 1, title: "Ran 5k" };
    const { onDelete, user } = setup({ bigWins: [win] });

    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledWith(win);
  });
});
