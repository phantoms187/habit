import PropTypes from "prop-types";
import Header from "../Header";
import { Main, Shell } from "./AppLayout.styles";

const AppLayout = ({ children }) => (
  <Shell>
    <Header />
    <Main>{children}</Main>
  </Shell>
);

AppLayout.propTypes = {
  children: PropTypes.node
};

export default AppLayout;
