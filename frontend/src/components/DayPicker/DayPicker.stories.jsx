import { useState } from "react";
import DayPicker from "./DayPicker";

const meta = {
  title: "Layout/DayPicker",
  component: DayPicker
};

export default meta;

export const Interactive = {
  render: function InteractivePicker() {
    const today = "2026-11-13";
    const [date, setDate] = useState(today);
    return <DayPicker date={date} today={today} onChange={setDate} />;
  }
};
