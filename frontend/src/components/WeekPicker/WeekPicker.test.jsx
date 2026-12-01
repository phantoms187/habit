import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import WeekPicker from "./WeekPicker";

describe("WeekPicker", () => {
  it("shows Week N over the Sun–Sat range with superscript ordinals and flips by week", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<WeekPicker weekStart="2026-11-22" onChange={onChange} />);

    expect(screen.getByText("Week 48")).toBeInTheDocument();
    const range = screen.getByText((_, node) => {
      if (!node || node.tagName !== "P") {
        return false;
      }
      return node.textContent === "Sun, Nov 22nd - Sat, Nov 28th, 2026";
    });
    expect(range).toBeInTheDocument();
    expect(range.querySelectorAll("sup")).toHaveLength(2);
    expect(range.querySelectorAll("sup")[0]).toHaveTextContent("nd");
    expect(range.querySelectorAll("sup")[1]).toHaveTextContent("th");

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-15");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-29");
  });
});
