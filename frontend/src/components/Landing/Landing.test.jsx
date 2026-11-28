import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import Landing from "./Landing";

const mockUseAuth = jest.fn();
const mockSignOut = jest.fn();

jest.mock("@clerk/react", () => {
  const React = require("react");
  return {
    ClerkProvider: ({ children }) => children,
    UserButton: () => React.createElement("div", { "data-testid": "clerk-user-button" }),
    useAuth: () => mockUseAuth(),
    useClerk: () => ({ signOut: mockSignOut })
  };
});

describe("Landing", () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
    mockSignOut.mockReset();
  });

  it("shows welcome copy and Log In when signed out", () => {
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: false });

    renderWithTheme(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/sign-in" element={<p>Sign in page</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Welcome to Habit" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Habit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Log Out" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "daily" })).not.toBeInTheDocument();
  });

  it("shows daily, dashboard, and Log Out when signed in", async () => {
    const user = userEvent.setup();
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: true });

    renderWithTheme(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/daily" element={<p>Daily board</p>} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Welcome to Habit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log Out" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "dashboard" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "daily" }));
    expect(screen.getByText("Daily board")).toBeInTheDocument();
  });

  it("navigates to dashboard from header button", async () => {
    const user = userEvent.setup();
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: true });

    renderWithTheme(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "dashboard" }));
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });

  it("navigates to sign-in from Log In", async () => {
    const user = userEvent.setup();
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: false });

    renderWithTheme(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/sign-in" element={<p>Sign in page</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Log In" }));
    expect(screen.getByText("Sign in page")).toBeInTheDocument();
  });
});
