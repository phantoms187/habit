import PropTypes from "prop-types";
import { Bar, Brand, Mark, Titles } from "./Header.styles";

const Header = ({ title = "Grove", subtitle = "A quieter way to keep the day" }) => (
  <Bar>
    <Brand>
      <Mark aria-hidden="true">G</Mark>
      <Titles>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </Titles>
    </Brand>
  </Bar>
);

Header.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string
};

export default Header;
