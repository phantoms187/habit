import { useRef } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import GoogleCalendarRefreshButton from "../GoogleCalendarRefreshButton";
import Header from "../Header";
import MobileBottomNav from "./MobileBottomNav";
import { PageBody, Pane, Sidebar, SidebarButton, SidebarScheduleLabel, SidebarScheduleRow } from "./SidebarLayout.styles";

const SWIPE_MIN_DX = 64;
const SWIPE_MAX_DY_RATIO = 0.75;

const sectionView = (pathname) => {
  const parts = pathname.split("/").filter(Boolean);
  return parts[1] || "daily";
};

const pathForSection = (section, pathname) => {
  const view = sectionView(pathname);
  return `/${section}/${view}`;
};

const SidebarLayout = ({ children, year = null, nav = null, action = null }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const touchStart = useRef(null);
  const onDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const onSchedule = pathname === "/schedule" || pathname.startsWith("/schedule/");

  const go = (path) => {
    navigate(path);
  };

  const goDashboard = () => go(pathForSection("dashboard", pathname));
  const goSchedule = () => go(pathForSection("schedule", pathname));

  const onPaneTouchStart = (event) => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const onPaneTouchEnd = (event) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN_DX) return;
    if (Math.abs(dy) > Math.abs(dx) * SWIPE_MAX_DY_RATIO) return;
    if (dx < 0 && onDashboard) goSchedule();
    if (dx > 0 && onSchedule) goDashboard();
  };

  return (
    <Shell>
      <Header year={year} nav={nav} action={action} />
      <PageBody>
        <Sidebar aria-label="App navigation">
          <SidebarButton type="button" $active={onDashboard} onClick={goDashboard}>
            Dashboard
          </SidebarButton>
          <SidebarScheduleRow $active={onSchedule}>
            <SidebarScheduleLabel type="button" onClick={goSchedule}>
              Schedule
            </SidebarScheduleLabel>
            <GoogleCalendarRefreshButton />
          </SidebarScheduleRow>
        </Sidebar>
        <Pane onTouchStart={onPaneTouchStart} onTouchEnd={onPaneTouchEnd}>
          {children}
        </Pane>
      </PageBody>
      <MobileBottomNav
        onDashboard={onDashboard}
        onSchedule={onSchedule}
        onDashboardTab={goDashboard}
        onScheduleTab={goSchedule}
      />
    </Shell>
  );
};

SidebarLayout.propTypes = {
  children: PropTypes.node,
  year: PropTypes.number,
  nav: PropTypes.node,
  action: PropTypes.node
};

export default SidebarLayout;
