import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/react";
import { ThemeProvider } from "styled-components";
import App from "./App";
import ClerkConfigError from "./components/ClerkConfigError/ClerkConfigError";
import { GlobalStyle } from "./GlobalStyle";
import { theme } from "./theme";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();
/* Path C: relative proxy so clerk-js uses https on this origin's /__clerk */
const proxyUrl = import.meta.env.VITE_CLERK_PROXY_URL?.trim() || undefined;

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
        >
          <App />
        </ClerkProvider>
      ) : (
        <ClerkConfigError />
      )}
    </ThemeProvider>
  </React.StrictMode>
);
