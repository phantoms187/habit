import "@testing-library/jest-dom";

jest.mock("@clerk/react", () => {
  const React = require("react");
  return {
    ClerkProvider: ({ children }) => children,
    SignedIn: ({ children }) => children,
    SignedOut: () => null,
    UserButton: () => React.createElement("div", { "data-testid": "clerk-user-button" }),
    SignIn: () => React.createElement("div", { "data-testid": "clerk-sign-in" }),
    SignUp: () => React.createElement("div", { "data-testid": "clerk-sign-up" }),
    useAuth: () => ({
      isLoaded: true,
      isSignedIn: true,
      userId: "user_test",
      getToken: async () => "test-token"
    }),
    useClerk: () => ({
      signOut: async () => undefined
    }),
    useUser: () => ({
      isLoaded: true,
      user: {
        id: "user_test",
        externalAccounts: []
      }
    })
  };
});
