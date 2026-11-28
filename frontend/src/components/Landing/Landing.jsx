import { useAuth } from "@clerk/react";
import { Navigate, useNavigate } from "react-router-dom";
import AppLayout from "../AppLayout";
import Button from "../Button";
import { HeaderActions } from "../Header/Header.styles";
import { Content, Welcome } from "./Landing.styles";

const Landing = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const navigate = useNavigate();

  if (isLoaded && isSignedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  let action = null;
  if (isLoaded) {
    action = (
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
        <Welcome>Welcome to Habit</Welcome>
      </Content>
    </AppLayout>
  );
};

export default Landing;
