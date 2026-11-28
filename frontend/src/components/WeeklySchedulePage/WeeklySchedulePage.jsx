import { UserButton } from "@clerk/react";
import { useState } from "react";
import Button from "../Button";
import { HeaderActions } from "../Header/Header.styles";
import SidebarLayout from "../SidebarLayout";
import WeekPicker from "../WeekPicker";
import { localIsoDate, startOfWeekSunday } from "../../utils/localDate";
import WeeklyScheduleBoard from "./WeeklyScheduleBoard";

const WeeklySchedulePage = () => {
  const [weekStart, setWeekStart] = useState(() => startOfWeekSunday(localIsoDate()));

  return (
    <SidebarLayout
      nav={<WeekPicker weekStart={weekStart} onChange={setWeekStart} variant="header" />}
      action={
        <HeaderActions>
          <Button
            variant="header"
            compact
            onClick={() => setWeekStart(startOfWeekSunday(localIsoDate()))}
          >
            Today
          </Button>
          <UserButton />
        </HeaderActions>
      }
    >
      <WeeklyScheduleBoard weekStart={weekStart} />
    </SidebarLayout>
  );
};

export default WeeklySchedulePage;
