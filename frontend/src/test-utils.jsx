import { render } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { theme } from "./theme";
import { GlobalStyle } from "./GlobalStyle";

export const renderWithTheme = (ui, options) =>
  render(
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {ui}
    </ThemeProvider>,
    options
  );

export * from "@testing-library/react";
