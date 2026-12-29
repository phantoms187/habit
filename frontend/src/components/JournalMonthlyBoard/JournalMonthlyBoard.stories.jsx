import { MemoryRouter } from "react-router-dom";
import JournalMonthlyBoard from "./JournalMonthlyBoard";
import { startOfMonth, localIsoDate } from "../../utils/localDate";

const meta = {
  title: "Habits/JournalMonthlyBoard",
  component: JournalMonthlyBoard,
  args: { monthStart: startOfMonth(localIsoDate()) },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    )
  ]
};

export default meta;

export const Default = {};
