import AppLayout from "./AppLayout";

const meta = {
  title: "Layout/AppLayout",
  component: AppLayout,
  parameters: {
    layout: "fullscreen"
  }
};

export default meta;

export const Default = {
  args: {
    children: <p>Your todos, schedule, and notes live here.</p>
  }
};
