import { hasAssociatedGoogleAccount } from "./googleAccount";

describe("hasAssociatedGoogleAccount", () => {
  it("is true when a Google external account is present", () => {
    expect(
      hasAssociatedGoogleAccount({
        externalAccounts: [{ provider: "google" }]
      })
    ).toBe(true);
  });

  it("is false for email-only users", () => {
    expect(hasAssociatedGoogleAccount({ externalAccounts: [] })).toBe(false);
    expect(hasAssociatedGoogleAccount(null)).toBe(false);
  });
});
