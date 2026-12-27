import PropTypes from "prop-types";
import { HeaderAction, HeaderRow, Subtitle, Surface, Title } from "./Card.styles";

const Card = ({
  title,
  subtitle,
  headerAction,
  titleBump = false,
  empty = false,
  flushHeader = false,
  overflowVisible = false,
  surfaceProps,
  children
}) => (
  <Surface {...surfaceProps} $empty={empty} $overflowVisible={overflowVisible}>
    {title || headerAction ? (
      <HeaderRow $hasSubtitle={Boolean(subtitle)} $empty={empty} $flushHeader={flushHeader}>
        {title ? <Title $bump={titleBump}>{title}</Title> : <span />}
        {headerAction ? <HeaderAction>{headerAction}</HeaderAction> : null}
      </HeaderRow>
    ) : null}
    {subtitle ? <Subtitle $empty={empty}>{subtitle}</Subtitle> : null}
    {children}
  </Surface>
);

Card.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  headerAction: PropTypes.node,
  titleBump: PropTypes.bool,
  empty: PropTypes.bool,
  flushHeader: PropTypes.bool,
  overflowVisible: PropTypes.bool,
  /** DOM attributes forwarded to the card surface. */
  surfaceProps: PropTypes.object,
  children: PropTypes.node
};

export default Card;
