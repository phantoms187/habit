import PropTypes from "prop-types";
import Header from "../Header";
import { Main, Shell } from "./AppLayout.styles";

const AppLayout = ({ children, nav = null, action = null }) => (
  <Shell>
    <Header nav={nav} action={action} />
    <Main>{children}</Main>
  </Shell>
);

AppLayout.propTypes = {
  children: PropTypes.node,
  nav: PropTypes.node,
  action: PropTypes.node
};

export default AppLayout;
