import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import TextArea from "./TextArea";

describe("TextArea", () => {
  it("renders a labeled textarea", () => {
    renderWithTheme(<TextArea id="note-body" label="Note" defaultValue="Breathe." />);
    expect(screen.getByLabelText("Note")).toHaveValue("Breathe.");
  });
});
