import { useRef } from "react";
import PropTypes from "prop-types";
import { BottomNav, BottomTab, BottomTabIcon } from "./MobileBottomNav.styles";

const LONG_PRESS_MS = 450;

/**
 * Mobile-only thumb-zone tabs. Edit is a dedicated control (tap toggles;
 * long-press forces edit on) so it is not tied to the Dashboard label.
 */
const MobileBottomNav = ({
  onDashboard,
  onSchedule,
  editing,
  onDashboardTab,
  onScheduleTab,
  onEditTab,
  onEditLongPress
}) => {
  const longPressTimer = useRef(null);
  const longPressFired = useRef(false);

  const clearLongPress = () => {
    if (longPressTimer.current != null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const startLongPress = () => {
    longPressFired.current = false;
    clearLongPress();
    longPressTimer.current = window.setTimeout(() => {
      longPressFired.current = true;
      onEditLongPress();
    }, LONG_PRESS_MS);
  };

  const finishTouchEdit = (event) => {
    event.preventDefault();
    const wasLongPress = longPressFired.current;
    clearLongPress();
    if (!wasLongPress) onEditTab();
    longPressFired.current = false;
  };

  return (
    <BottomNav aria-label="Primary">
      <BottomTab
        type="button"
        $active={onDashboard && !editing}
        aria-current={onDashboard && !editing ? "page" : undefined}
        onClick={onDashboardTab}
      >
        <BottomTabIcon aria-hidden="true">⌂</BottomTabIcon>
        Dashboard
      </BottomTab>
      <BottomTab
        type="button"
        $active={onSchedule}
        aria-current={onSchedule ? "page" : undefined}
        onClick={onScheduleTab}
      >
        <BottomTabIcon aria-hidden="true">▦</BottomTabIcon>
        Schedule
      </BottomTab>
      <BottomTab
        type="button"
        $active={editing}
        aria-label={editing ? "Done editing" : "Edit"}
        aria-pressed={editing}
        title={editing ? "Done editing" : "Edit (tap or long-press)"}
        onClick={onEditTab}
        onTouchStart={startLongPress}
        onTouchEnd={finishTouchEdit}
        onTouchCancel={clearLongPress}
        onContextMenu={(event) => event.preventDefault()}
      >
        <BottomTabIcon aria-hidden="true">✎</BottomTabIcon>
        {editing ? "Done" : "Edit"}
      </BottomTab>
    </BottomNav>
  );
};

MobileBottomNav.propTypes = {
  onDashboard: PropTypes.bool,
  onSchedule: PropTypes.bool,
  editing: PropTypes.bool,
  onDashboardTab: PropTypes.func.isRequired,
  onScheduleTab: PropTypes.func.isRequired,
  onEditTab: PropTypes.func.isRequired,
  onEditLongPress: PropTypes.func.isRequired
};

export default MobileBottomNav;
