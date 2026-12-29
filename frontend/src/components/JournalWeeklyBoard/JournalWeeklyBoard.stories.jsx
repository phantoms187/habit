import { MemoryRouter } from "react-router-dom";
import JournalWeeklyBoard from "./JournalWeeklyBoard";
import { startOfWeekSunday, localIsoDate } from "../../utils/localDate";

const meta = {
  title: "Habits/JournalWeeklyBoard",
  component: JournalWeeklyBoard,
  args: { weekStart: startOfWeekSunday(localIsoDate()) },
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
