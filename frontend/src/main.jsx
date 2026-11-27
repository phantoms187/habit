import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import { ThemeProvider } from "styled-components";
import App from "./App";
import ClerkConfigError from "./components/ClerkConfigError/ClerkConfigError";
import { GlobalStyle } from "./GlobalStyle";
import { theme } from "./theme";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {publishableKey ? (
        <ClerkProvider
          publishableKey={publishableKey}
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
