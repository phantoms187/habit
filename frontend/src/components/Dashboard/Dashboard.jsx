import { UserButton } from "@clerk/react";
import { useState } from "react";
import Button from "../Button";
import DayPicker from "../DayPicker";
import { HeaderActions } from "../Header/Header.styles";
import SidebarLayout from "../SidebarLayout";
import { localIsoDate } from "../../utils/localDate";
import DailyBoard from "./DailyBoard";

const Dashboard = () => {
  const today = localIsoDate();
  const [date, setDate] = useState(today);

  return (
    <SidebarLayout
      nav={<DayPicker date={date} today={today} onChange={setDate} variant="header" />}
      action={
        <HeaderActions>
          <Button variant="header" compact onClick={() => setDate(today)}>
            Today
          </Button>
          <UserButton />
        </HeaderActions>
      }
    >
      <DailyBoard date={date} />
    </SidebarLayout>
  );
};

export default Dashboard;
