import { useAuth, useClerk } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../AppLayout";
import Button from "../Button";
import { HeaderActions } from "../Header/Header.styles";
import { Content, Title } from "./DashboardPage.styles";

const DashboardPage = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  let action = null;
  if (isLoaded) {
    action = isSignedIn ? (
      <HeaderActions>
        <Button variant="header" compact onClick={() => navigate("/daily")}>
          daily
        </Button>
        <Button variant="header" compact onClick={() => navigate("/dashboard")}>
          dashboard
        </Button>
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
    <AppLayout action={action}>
      <Content>
        <Title>Dashboard</Title>
      </Content>
    </AppLayout>
  );
};

export default DashboardPage;
