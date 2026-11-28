import { UserButton } from "@clerk/react";
import { useState } from "react";
import Button from "../Button";
import { HeaderActions } from "../Header/Header.styles";
import MonthPicker from "../MonthPicker";
import SidebarLayout from "../SidebarLayout";
import { localIsoDate, startOfMonth } from "../../utils/localDate";
import MonthlyScheduleBoard from "./MonthlyScheduleBoard";

const MonthlySchedulePage = () => {
  const [monthStart, setMonthStart] = useState(() => startOfMonth(localIsoDate()));

  return (
    <SidebarLayout
      nav={<MonthPicker monthStart={monthStart} onChange={setMonthStart} variant="header" />}
      action={
        <HeaderActions>
          <Button
            variant="header"
            compact
            onClick={() => setMonthStart(startOfMonth(localIsoDate()))}
          >
            Today
          </Button>
          <UserButton />
        </HeaderActions>
      }
    >
      <MonthlyScheduleBoard monthStart={monthStart} />
    </SidebarLayout>
  );
};

export default MonthlySchedulePage;
