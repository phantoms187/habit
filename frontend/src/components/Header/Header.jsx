import PropTypes from "prop-types";
import { Bar, Brand, Mark, Titles } from "./Header.styles";

const Header = ({ title = "Habit", subtitle = "Let's get going!", action = null }) => (
  <Bar>
    <Brand>
      <Mark aria-hidden="true">H</Mark>
      <Titles>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </Titles>
    </Brand>
    {action}
  </Bar>
);

Header.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  action: PropTypes.node
};

export default Header;
