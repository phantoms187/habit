import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body, #root {
    min-height: 100%;
  }

  body {
    margin: 0;
    color: ${({ theme }) => theme.colors.forest};
    background:
      radial-gradient(circle at top, ${({ theme }) => theme.colors.parchment} 0%, ${({ theme }) => theme.colors.cream} 42%, ${({ theme }) => theme.colors.sand} 100%);
    font-family: ${({ theme }) => theme.fonts.body};
    line-height: 1.5;
  }

  button, input, textarea {
    font-family: inherit;
  }

  h1, h2, h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 650;
    letter-spacing: -0.02em;
  }
`;
