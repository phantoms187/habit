import Button from "./Button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: {
    children: "Add habit"
  }
};

export default meta;

export const Primary = {};

export const Ghost = {
  args: { variant: "ghost", children: "Cancel" }
};

export const Danger = {
  args: { variant: "danger", children: "Delete" }
};
