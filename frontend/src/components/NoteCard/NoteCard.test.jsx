import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import NoteCard from "./NoteCard";

describe("NoteCard", () => {
  it("falls back to untitled when no title is given", () => {
    renderWithTheme(
      <NoteCard note={{ id: 1, title: "", body: "Leave the porch light on." }} onDelete={jest.fn()} />
    );

    expect(screen.getByRole("heading", { name: "Untitled note" })).toBeInTheDocument();
    expect(screen.getByText("Leave the porch light on.")).toBeInTheDocument();
  });
});
