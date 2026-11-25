import PropTypes from "prop-types";
import { ActionSlot, Bar, Brand, Mark, NavSlot, Titles } from "./Header.styles";

const Header = ({ title = "Habit", subtitle = "Let's get going!", nav = null, action = null }) => (
  <Bar>
    <Brand>
      <Mark aria-hidden="true">H</Mark>
      <Titles>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </Titles>
    </Brand>
    <NavSlot>{nav}</NavSlot>
    <ActionSlot>{action}</ActionSlot>
  </Bar>
);

Header.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  nav: PropTypes.node,
  action: PropTypes.node
};

export default Header;
