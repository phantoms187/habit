import { createRef } from "react";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import AnchoredPickerPopover from "./AnchoredPickerPopover";
import { PICKER_POPOVER_Z_INDEX } from "./DayPicker.styles";

describe("AnchoredPickerPopover", () => {
  it("portals below the header with top stacking z-index", () => {
    const anchorRef = createRef();
    const header = document.createElement("header");
    header.getBoundingClientRect = () => ({
      top: 0,
      bottom: 120,
      left: 0,
      right: 400,
      width: 400,
      height: 120
    });
    document.body.appendChild(header);

    const anchor = document.createElement("div");
    anchor.getBoundingClientRect = () => ({
      top: 80,
      bottom: 100,
      left: 100,
      right: 200,
      width: 100,
      height: 20
    });
    document.body.appendChild(anchor);
    anchorRef.current = anchor;

    renderWithTheme(
      <AnchoredPickerPopover
        anchorRef={anchorRef}
        open
        role="dialog"
        aria-label="Choose a date"
        data-picker-popover="true"
      >
        Calendar
      </AnchoredPickerPopover>
    );

    const dialog = screen.getByRole("dialog", { name: "Choose a date" });
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog).toHaveStyle({
      position: "fixed",
      top: "128px",
      zIndex: String(PICKER_POPOVER_Z_INDEX)
    });

    header.remove();
    anchor.remove();
  });
});
