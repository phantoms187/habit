import { useState } from "react";
import TextInput from "./TextInput";

const meta = {
  title: "Components/TextInput",
  component: TextInput
};

export default meta;

export const Empty = {
  args: {
    id: "habit",
    label: "Habit",
    placeholder: "Water the plants"
  }
};

export const Controlled = {
  render: function ControlledInput() {
    const [value, setValue] = useState("Morning pages");
    return (
      <TextInput
        id="controlled-habit"
        label="Habit"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    );
  }
};
