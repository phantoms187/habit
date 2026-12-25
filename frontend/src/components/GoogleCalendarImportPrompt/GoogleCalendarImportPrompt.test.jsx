import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import GoogleCalendarImportPrompt from "./GoogleCalendarImportPrompt";
import * as api from "../../api/client";

jest.mock("../../api/client");

const mockUseUser = jest.fn();

jest.mock("@clerk/react", () => ({
  useAuth: () => ({
    isLoaded: true,
    isSignedIn: true,
    userId: "user_test",
    getToken: async () => "test-token"
  }),
  useUser: () => mockUseUser()
}));

const renderPrompt = () =>
  renderWithTheme(
    <MemoryRouter>
      <GoogleCalendarImportPrompt />
    </MemoryRouter>
  );

describe("GoogleCalendarImportPrompt", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.fetchGoogleCalendarStatus.mockResolvedValue({ connected: false });
    api.fetchGoogleCalendarImport.mockResolvedValue({ prompt: true });
    api.decideGoogleCalendarImport.mockResolvedValue({ authorize_url: null });
    api.pullGoogleCalendar.mockResolvedValue({ skipped: true });
  });

  it("does not prompt email-only users", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [] }
    });

    renderPrompt();

    await waitFor(() => {
      expect(api.fetchGoogleCalendarImport).not.toHaveBeenCalled();
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("prompts Google users on first setup and starts Habit Calendar OAuth", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [{ provider: "google" }] }
    });
    api.decideGoogleCalendarImport.mockResolvedValue({
      authorize_url: "https://accounts.google.com/o/oauth2/v2/auth?state=test"
    });
    const assign = jest.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { assign }
    });

    renderPrompt();

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Import Google Calendar/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Import and sync" }));

    await waitFor(() => {
      expect(api.decideGoogleCalendarImport).toHaveBeenCalledWith(true);
    });
    expect(assign).toHaveBeenCalledWith(
      "https://accounts.google.com/o/oauth2/v2/auth?state=test"
    );
  });

  it("pulls immediately for a connected Google account", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [{ provider: "google" }] }
    });
    api.fetchGoogleCalendarStatus.mockResolvedValue({ connected: true });
    api.pullGoogleCalendar.mockResolvedValue({ skipped: false, ok: true });

    renderPrompt();

    await waitFor(() => {
      expect(api.pullGoogleCalendar).toHaveBeenCalled();
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows a reconnect link when a connected Calendar pull needs more Google permission", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [{ provider: "google" }] }
    });
    api.fetchGoogleCalendarStatus.mockResolvedValue({ connected: true });
    const error = new Error("Google Calendar error: Request had insufficient authentication scopes. (403)");
    error.reconnect = true;
    error.authorize_url = "https://accounts.google.com/o/oauth2/v2/auth?state=reconnect";
    api.pullGoogleCalendar.mockRejectedValue(error);

    renderPrompt();

    const link = await screen.findByRole("link", { name: "Reconnect Google Calendar" });
    expect(link).toHaveAttribute("href", error.authorize_url);
  });

  it("does not prompt again after the first decision", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [{ provider: "google" }] }
    });
    api.fetchGoogleCalendarImport.mockResolvedValue({ prompt: false });

    renderPrompt();

    await waitFor(() => {
      expect(api.fetchGoogleCalendarImport).toHaveBeenCalled();
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
