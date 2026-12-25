import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import GoogleCalendarRefreshButton from "./GoogleCalendarRefreshButton";
import * as api from "../../api/client";
import { CALENDAR_SYNCED_EVENT } from "../../utils/calendarSyncEvents";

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

describe("GoogleCalendarRefreshButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.fetchGoogleCalendarStatus.mockResolvedValue({ connected: true });
    api.pullGoogleCalendar.mockResolvedValue({ skipped: false, ok: true });
  });

  it("stays hidden for email-only users", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [] }
    });

    renderWithTheme(<GoogleCalendarRefreshButton />);

    await waitFor(() => {
      expect(api.fetchGoogleCalendarStatus).not.toHaveBeenCalled();
    });
    expect(
      screen.queryByRole("button", { name: "Refresh Google Calendar" })
    ).not.toBeInTheDocument();
  });

  it("pulls Calendar immediately when a connected Google user clicks refresh", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [{ provider: "google" }] }
    });
    const synced = jest.fn();
    window.addEventListener(CALENDAR_SYNCED_EVENT, synced);

    renderWithTheme(<GoogleCalendarRefreshButton />);

    const button = await screen.findByRole("button", { name: "Refresh Google Calendar" });
    await userEvent.click(button);

    await waitFor(() => {
      expect(api.pullGoogleCalendar).toHaveBeenCalledTimes(1);
    });
    expect(synced).toHaveBeenCalled();
    expect(screen.queryByText("Refresh calendar")).not.toBeInTheDocument();
    window.removeEventListener(CALENDAR_SYNCED_EVENT, synced);
  });

  it("shows a reconnect link when Calendar pull needs additional Google permission", async () => {
    mockUseUser.mockReturnValue({
      isLoaded: true,
      user: { id: "user_test", externalAccounts: [{ provider: "google" }] }
    });
    const error = new Error("Google Calendar error: Request had insufficient authentication scopes. (403)");
    error.reconnect = true;
    error.authorize_url = "https://accounts.google.com/o/oauth2/v2/auth?state=reconnect";
    api.pullGoogleCalendar.mockRejectedValue(error);

    renderWithTheme(<GoogleCalendarRefreshButton />);

    const button = await screen.findByRole("button", { name: "Refresh Google Calendar" });
    await userEvent.click(button);

    const link = await screen.findByRole("link", { name: "Reconnect Google Calendar" });
    expect(link).toHaveAttribute("href", error.authorize_url);
  });
});
