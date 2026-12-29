import PropTypes from "prop-types";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";
import {
  ActionSlot,
  Bar,
  Brand,
  BrandGroup,
  HeaderYear,
  LeadingSlot,
  Mark,
  NavSlot,
  Titles,
  Tortoise
} from "./Header.styles";

/** Dark filled tortoise silhouette (decorative shadow). */
const TortoiseSilhouette = () => (
  <svg viewBox="0 0 64 38" aria-hidden="true" focusable="false">
    <ellipse cx="30" cy="22" rx="22" ry="12" fill="currentColor" />
    <ellipse cx="30" cy="18" rx="16" ry="10" fill="currentColor" opacity="0.92" />
    <circle cx="48" cy="18" r="6.5" fill="currentColor" />
    <ellipse cx="54" cy="16.5" rx="2.2" ry="1.4" fill="currentColor" />
    <ellipse cx="16" cy="30" rx="3.2" ry="2.2" fill="currentColor" />
    <ellipse cx="26" cy="31.5" rx="3.2" ry="2.2" fill="currentColor" />
    <ellipse cx="36" cy="31.5" rx="3.2" ry="2.2" fill="currentColor" />
    <ellipse cx="44" cy="29.5" rx="3" ry="2" fill="currentColor" />
    <path
      d="M12 16c4-6 12-9 22-8 2 0 3 2 2 3-6-1-12 0-16 3-2 1.5-4 1-8 2z"
      fill="currentColor"
      opacity="0.85"
    />
  </svg>
);

const Header = ({
  title = "Habit",
  subtitle = "Let's get going!",
  year = null,
  leading = null,
  nav = null,
  action = null
}) => {
  const mobile = useIsMobileViewport();
  const aboveDate = !mobile && Boolean(nav) && year != null;
  const besideLogo = !aboveDate && year != null;
  const yearLabel =
    year != null ? (
      <HeaderYear aria-hidden="true" $aboveDate={aboveDate}>
        {year}
      </HeaderYear>
    ) : null;

  return (
    <Bar $hasLeading={Boolean(leading)}>
      {leading ? <LeadingSlot>{leading}</LeadingSlot> : null}
      <BrandGroup>
        <Brand to="/dashboard" aria-label="Habit home">
          <Mark aria-hidden="true">H</Mark>
          <Titles>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </Titles>
        </Brand>
        {besideLogo ? yearLabel : null}
      </BrandGroup>
      <Tortoise aria-hidden="true" $besideYear={besideLogo}>
        <TortoiseSilhouette />
      </Tortoise>
      <NavSlot $stacked={aboveDate}>
        {aboveDate ? yearLabel : null}
        {nav}
      </NavSlot>
      <ActionSlot>{action}</ActionSlot>
    </Bar>
  );
};

Header.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  /** Period year shown above the date on desktop and beside the logo on smaller screens. */
  year: PropTypes.number,
  leading: PropTypes.node,
  nav: PropTypes.node,
  action: PropTypes.node
};

export default Header;
