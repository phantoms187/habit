import { render, waitFor } from "@testing-library/react";
import GoogleCalendarAutoSync from "./GoogleCalendarAutoSync";
import * as api from "../../api/client";

jest.mock("../../api/client", () => ({
  pullGoogleCalendar: jest.fn()
}));

jest.mock("@clerk/react", () => ({
  useAuth: () => ({
    isLoaded: true,
    isSignedIn: true
  })
}));

describe("GoogleCalendarAutoSync", () => {
  beforeEach(() => {
    api.pullGoogleCalendar.mockResolvedValue({ skipped: false, ok: true });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("pulls Calendar immediately for a signed-in session", async () => {
    render(<GoogleCalendarAutoSync />);

    await waitFor(() => {
      expect(api.pullGoogleCalendar).toHaveBeenCalledTimes(1);
    });
  });
});
