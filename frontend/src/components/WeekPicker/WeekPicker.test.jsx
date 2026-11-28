import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import WeekPicker from "./WeekPicker";

describe("WeekPicker", () => {
  it("shows the Sun–Sat week label with superscript ordinals and flips by week", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithTheme(<WeekPicker weekStart="2026-11-22" onChange={onChange} />);

    const label = screen.getByText((_, node) => {
      if (!node || node.tagName !== "P") {
        return false;
      }
      return node.textContent === "Week 48: Sun, Nov 22nd - Sat, Nov 28th, 2026";
    });
    expect(label).toBeInTheDocument();
    expect(label.querySelectorAll("sup")).toHaveLength(2);
    expect(label.querySelectorAll("sup")[0]).toHaveTextContent("nd");
    expect(label.querySelectorAll("sup")[1]).toHaveTextContent("th");

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-15");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-29");
  });
});
