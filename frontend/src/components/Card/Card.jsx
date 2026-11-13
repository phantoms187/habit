import PropTypes from "prop-types";
import { Subtitle, Surface, Title } from "./Card.styles";

const Card = ({ title, subtitle, children }) => (
  <Surface>
    {title ? <Title>{title}</Title> : null}
    {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
    {children}
  </Surface>
);

Card.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  children: PropTypes.node
};

export default Card;
