import { useAuth, useClerk } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import { HeaderActions } from "../Header/Header.styles";
import SidebarLayout from "../SidebarLayout";
import { Title } from "./DashboardPage.styles";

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
    <SidebarLayout action={action}>
      <Title>Dashboard</Title>
    </SidebarLayout>
  );
};

export default DashboardPage;
