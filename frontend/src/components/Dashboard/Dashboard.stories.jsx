import { ThemeProvider } from "styled-components";
import Dashboard from "./Dashboard";
import { theme } from "../../theme";

const meta = {
  title: "Habits/Dashboard",
  component: Dashboard,
  parameters: {
    layout: "fullscreen"
  }
};

export default meta;

export const LoadingState = {
  render: () => (
    <ThemeProvider theme={theme}>
      <Dashboard />
    </ThemeProvider>
  )
};
