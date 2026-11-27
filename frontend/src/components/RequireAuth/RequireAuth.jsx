import PropTypes from "prop-types";
import { useAuth } from "@clerk/clerk-react";
import { Navigate, useLocation } from "react-router-dom";
import { Lead, Page, Welcome } from "../Landing/Landing.styles";

const RequireAuth = ({ children }) => {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();

  if (!isLoaded) {
    return (
      <Page>
        <Welcome>Habit</Welcome>
        <Lead>Checking sign-in…</Lead>
      </Page>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }

  return children;
};

RequireAuth.propTypes = {
  children: PropTypes.node
};

export default RequireAuth;
