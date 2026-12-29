import PropTypes from "prop-types";
import GoogleCalendarRefreshButton from "../GoogleCalendarRefreshButton";
import { BottomNav, BottomTab, BottomTabIcon, BottomScheduleLabel, BottomScheduleTab } from "./MobileBottomNav.styles";

/** Mobile-only thumb-zone tabs for Dashboard, Schedule, and Journal. */
const MobileBottomNav = ({
  onDashboard,
  onSchedule,
  onJournal,
  onDashboardTab,
  onScheduleTab,
  onJournalTab
}) => (
  <BottomNav aria-label="Primary">
    <BottomTab
      type="button"
      $active={onDashboard}
      aria-current={onDashboard ? "page" : undefined}
      onClick={onDashboardTab}
    >
      <BottomTabIcon aria-hidden="true">⌂</BottomTabIcon>
      Dashboard
    </BottomTab>
    <BottomScheduleTab $active={onSchedule}>
      <BottomScheduleLabel
        type="button"
        aria-current={onSchedule ? "page" : undefined}
        onClick={onScheduleTab}
      >
        <BottomTabIcon aria-hidden="true">▦</BottomTabIcon>
        Schedule
      </BottomScheduleLabel>
      <GoogleCalendarRefreshButton />
    </BottomScheduleTab>
    <BottomTab
      type="button"
      $active={onJournal}
      aria-current={onJournal ? "page" : undefined}
      onClick={onJournalTab}
    >
      <BottomTabIcon aria-hidden="true">✎</BottomTabIcon>
      Journal
    </BottomTab>
  </BottomNav>
);

MobileBottomNav.propTypes = {
  onDashboard: PropTypes.bool,
  onSchedule: PropTypes.bool,
  onJournal: PropTypes.bool,
  onDashboardTab: PropTypes.func.isRequired,
  onScheduleTab: PropTypes.func.isRequired,
  onJournalTab: PropTypes.func.isRequired
};

export default MobileBottomNav;
