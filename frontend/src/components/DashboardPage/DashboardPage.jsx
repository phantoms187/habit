import { useAuth, useClerk } from "@clerk/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Button from "../Button";
import DailyBoard from "../Dashboard/DailyBoard";
import DayPicker from "../DayPicker";
import Header from "../Header";
import { HeaderActions } from "../Header/Header.styles";
import { localIsoDate } from "../../utils/localDate";
import { PageBody, Pane, Sidebar, SidebarButton, Title } from "./DashboardPage.styles";

const DashboardPage = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const today = localIsoDate();
  const [date, setDate] = useState(today);
  const [view, setView] = useState("dashboard");

  let action = null;
  if (isLoaded) {
    action = isSignedIn ? (
      <HeaderActions>
        {view === "daily" ? (
          <Button variant="header" compact onClick={() => setDate(today)}>
            Today
          </Button>
        ) : null}
        <Button
          variant="header"
          compact
          onClick={() => {
            void signOut({ redirectUrl: "/" });
          }}
        >
          Log Out
        </Button>
      </HeaderActions>
    ) : (
      <HeaderActions>
        <Button variant="header" compact onClick={() => navigate("/sign-in")}>
          Log In
        </Button>
      </HeaderActions>
    );
  }

  const nav =
    view === "daily" ? (
      <DayPicker date={date} today={today} onChange={setDate} variant="header" />
    ) : null;

  return (
    <Shell>
      <Header nav={nav} action={action} />
      <PageBody>
        <Sidebar aria-label="Dashboard navigation">
          <SidebarButton
            type="button"
            $active={view === "daily"}
            onClick={() => setView("daily")}
          >
            daily
          </SidebarButton>
        </Sidebar>
        <Pane>
          {view === "daily" ? <DailyBoard date={date} /> : <Title>Dashboard</Title>}
        </Pane>
      </PageBody>
    </Shell>
  );
};

export default DashboardPage;
