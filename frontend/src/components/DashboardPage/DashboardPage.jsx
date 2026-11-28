import { useAuth, useClerk } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Button from "../Button";
import Header from "../Header";
import { HeaderActions } from "../Header/Header.styles";
import { PageBody, Pane, Sidebar, SidebarButton, Title } from "./DashboardPage.styles";

const DashboardPage = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  let action = null;
  if (isLoaded) {
    action = isSignedIn ? (
      <HeaderActions>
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

  return (
    <Shell>
      <Header action={action} />
      <PageBody>
        <Sidebar aria-label="Dashboard navigation">
          <SidebarButton type="button" onClick={() => navigate("/daily")}>
            daily
          </SidebarButton>
        </Sidebar>
        <Pane>
          <Title>Dashboard</Title>
        </Pane>
      </PageBody>
    </Shell>
  );
};

export default DashboardPage;
