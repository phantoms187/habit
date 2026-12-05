import { statusErrorMessage } from "./apiErrorDisplay";

describe("statusErrorMessage", () => {
  it("suppresses Clerk Unauthorized party (LAN azp)", () => {
    expect(statusErrorMessage("Unauthorized party")).toBe("");
    expect(statusErrorMessage(new Error("Unauthorized party"))).toBe("");
    expect(statusErrorMessage("  Unauthorized party  ")).toBe("");
  });

  it("keeps real auth and API failures", () => {
    expect(statusErrorMessage("Sign in required")).toBe("Sign in required");
    expect(statusErrorMessage(new Error("Invalid Clerk session token (expired)"))).toBe(
      "Invalid Clerk session token (expired)"
    );
    expect(statusErrorMessage("Not found")).toBe("Not found");
  });

  it("returns empty for blank input", () => {
    expect(statusErrorMessage("")).toBe("");
    expect(statusErrorMessage("   ")).toBe("");
    expect(statusErrorMessage(null)).toBe("");
    expect(statusErrorMessage(undefined)).toBe("");
  });
});
