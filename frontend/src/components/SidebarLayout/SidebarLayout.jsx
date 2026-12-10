import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Header from "../Header";
import { DashboardEditContext } from "./DashboardEditContext";
import MobileBottomNav from "./MobileBottomNav";
import {
  PageBody,
  Pane,
  Sidebar,
  SidebarButton,
  SidebarDashLabel,
  SidebarDashPencil,
  SidebarDashTab
} from "./SidebarLayout.styles";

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

const SidebarLayout = ({ children, nav = null, action = null }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [editing, setEditing] = useState(false);
  const touchStart = useRef(null);
  const onDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const onSchedule = pathname === "/schedule" || pathname.startsWith("/schedule/");

  useEffect(() => {
    if (!onDashboard) setEditing(false);
  }, [onDashboard]);

  const go = (path) => {
    navigate(path);
  };

  const goDashboard = () => go(pathForSection("dashboard", pathname));
  const goSchedule = () => go(pathForSection("schedule", pathname));

  const activateEdit = () => {
    if (!onDashboard) go(pathForSection("dashboard", pathname));
    setEditing(true);
  };

  const toggleEdit = () => {
    if (!onDashboard) {
      go(pathForSection("dashboard", pathname));
      setEditing(true);
      return;
    }
    setEditing((current) => !current);
  };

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

  const editValue = useMemo(
    () => ({
      editing,
      toggleEditing: () => setEditing((current) => !current)
    }),
    [editing]
  );

  return (
    <DashboardEditContext.Provider value={editValue}>
      <Shell>
        <Header nav={nav} action={action} />
        <PageBody>
          <Sidebar aria-label="App navigation">
            <SidebarDashTab $active={onDashboard}>
              <SidebarDashLabel type="button" onClick={goDashboard}>
                Dashboard
              </SidebarDashLabel>
              <SidebarDashPencil
                type="button"
                data-sidebar-pencil
                aria-label={editing ? "Done editing Dashboard" : "Edit Dashboard"}
                aria-pressed={editing}
                title={editing ? "Done editing Dashboard" : "Edit Dashboard"}
                onClick={(event) => {
                  event.stopPropagation();
                  setEditing((current) => !current);
                }}
              >
                ✎
              </SidebarDashPencil>
            </SidebarDashTab>
            <SidebarButton type="button" $active={onSchedule} onClick={goSchedule}>
              Schedule
            </SidebarButton>
          </Sidebar>
          <Pane onTouchStart={onPaneTouchStart} onTouchEnd={onPaneTouchEnd}>
            {children}
          </Pane>
        </PageBody>
        <MobileBottomNav
          onDashboard={onDashboard}
          onSchedule={onSchedule}
          editing={editing}
          onDashboardTab={goDashboard}
          onScheduleTab={goSchedule}
          onEditTab={toggleEdit}
          onEditLongPress={activateEdit}
        />
      </Shell>
    </DashboardEditContext.Provider>
  );
};

SidebarLayout.propTypes = {
  children: PropTypes.node,
  nav: PropTypes.node,
  action: PropTypes.node
};

export default SidebarLayout;
