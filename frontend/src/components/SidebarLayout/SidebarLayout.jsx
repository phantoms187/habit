import { useEffect, useId, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Header from "../Header";
import { DashboardEditContext } from "./DashboardEditContext";
import {
  MenuButton,
  NavBackdrop,
  PageBody,
  Pane,
  Sidebar,
  SidebarButton,
  SidebarDashLabel,
  SidebarDashPencil,
  SidebarDashTab
} from "./SidebarLayout.styles";

const MenuIcon = ({ open }) =>
  open ? (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M6 6l12 12M18 6L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );

MenuIcon.propTypes = {
  open: PropTypes.bool
};

const SidebarLayout = ({ children, nav = null, action = null }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navId = useId();
  const [navOpen, setNavOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const onDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const onSchedule = pathname === "/schedule" || pathname.startsWith("/schedule/");

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!onDashboard) setEditing(false);
  }, [onDashboard]);

  useEffect(() => {
    if (!navOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  const go = (path) => {
    setNavOpen(false);
    navigate(path);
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
        <Header
          leading={
            <MenuButton
              type="button"
              aria-label={navOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={navOpen}
              aria-controls={navId}
              onClick={() => setNavOpen((open) => !open)}
            >
              <MenuIcon open={navOpen} />
            </MenuButton>
          }
          nav={nav}
          action={action}
        />
        <PageBody>
          <NavBackdrop $open={navOpen} onClick={() => setNavOpen(false)} aria-hidden="true" />
          <Sidebar id={navId} aria-label="App navigation" $open={navOpen}>
            <SidebarDashTab $active={onDashboard}>
              <SidebarDashLabel type="button" onClick={() => go("/dashboard")}>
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
            <SidebarButton type="button" $active={onSchedule} onClick={() => go("/schedule")}>
              Schedule
            </SidebarButton>
          </Sidebar>
          <Pane>{children}</Pane>
        </PageBody>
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
