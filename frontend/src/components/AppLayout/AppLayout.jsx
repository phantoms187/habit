import PropTypes from "prop-types";
import Header from "../Header";
import { Main, Shell } from "./AppLayout.styles";

const AppLayout = ({ children, action = null }) => (
  <Shell>
    <Header action={action} />
    <Main>{children}</Main>
  </Shell>
);

AppLayout.propTypes = {
  children: PropTypes.node,
  action: PropTypes.node
};

export default AppLayout;
