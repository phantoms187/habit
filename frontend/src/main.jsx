import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/react";
import { ThemeProvider } from "styled-components";
import App from "./App";
import ClerkConfigError from "./components/ClerkConfigError/ClerkConfigError";
import { resolveClerkProxyUrl } from "./clerkProxy";
import { GlobalStyle } from "./GlobalStyle";
import { theme } from "./theme";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();
/* Path C on *.vercel.app only. Custom Habit domain talks to clerk.habit.dwdavis187.dev. */
const proxyUrl = resolveClerkProxyUrl(
  import.meta.env.VITE_CLERK_PROXY_URL,
  typeof window !== "undefined" ? window.location.hostname : ""
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {publishableKey ? (
        <ClerkProvider
          publishableKey={publishableKey}
          proxyUrl={proxyUrl}
          afterSignOutUrl="/"
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          allowedRedirectOrigins={[
            "https://habit.dwdavis187.dev",
            "https://dwdavis187.dev",
          ]}
        >
          <App />
        </ClerkProvider>
      ) : (
        <ClerkConfigError />
      )}
    </ThemeProvider>
  </React.StrictMode>
);
