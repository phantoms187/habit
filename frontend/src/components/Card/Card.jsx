import PropTypes from "prop-types";
import { HeaderAction, HeaderRow, Subtitle, Surface, Title } from "./Card.styles";

const Card = ({ title, subtitle, headerAction, titleBump = false, children }) => (
  <Surface>
    {title || headerAction ? (
      <HeaderRow $hasSubtitle={Boolean(subtitle)}>
        {title ? <Title $bump={titleBump}>{title}</Title> : <span />}
        {headerAction ? <HeaderAction>{headerAction}</HeaderAction> : null}
      </HeaderRow>
    ) : null}
    {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
    {children}
  </Surface>
);

Card.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  headerAction: PropTypes.node,
  titleBump: PropTypes.bool,
  children: PropTypes.node
};

export default Card;
