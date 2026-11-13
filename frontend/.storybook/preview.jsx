import { ThemeProvider } from "styled-components";
import { theme } from "../src/theme";
import { GlobalStyle } from "../src/GlobalStyle";

const preview = {
  decorators: [
    (Story) => (
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <div style={{ padding: "1.5rem", background: theme.colors.cream, minHeight: "100vh" }}>
          <Story />
        </div>
      </ThemeProvider>
    )
  ],
  parameters: {
    backgrounds: {
      default: "cream",
      values: [
        { name: "cream", value: "#F4EFE6" },
        { name: "forest", value: "#1B4332" }
      ]
    }
  }
};

export default preview;
