import { useEffect, useId, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Header from "../Header";
import {
  MenuButton,
  NavBackdrop,
  NavGroup,
  PageBody,
  Pane,
  Sidebar,
  SidebarButton,
  SidebarSubnav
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
  const onDaily = pathname === "/daily";
  const onSchedule = pathname === "/schedule";
  const onWeekly = pathname === "/weekly";
  const onWeeklySchedule = pathname === "/weekly-schedule";
  const onMonthly = pathname === "/monthly";
  const onMonthlySchedule = pathname === "/monthly-schedule";

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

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

  return (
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
          <NavGroup>
            <SidebarButton
              type="button"
              $active={onDaily || onSchedule}
              onClick={() => go("/daily")}
            >
              daily
            </SidebarButton>
            <SidebarSubnav role="navigation" aria-label="Daily section">
              <SidebarButton
                type="button"
                $nested
                $active={onSchedule}
                onClick={() => go("/schedule")}
              >
                schedule
              </SidebarButton>
            </SidebarSubnav>
          </NavGroup>
          <NavGroup>
            <SidebarButton
              type="button"
              $active={onWeekly || onWeeklySchedule}
              onClick={() => go("/weekly")}
            >
              weekly
            </SidebarButton>
            <SidebarSubnav role="navigation" aria-label="Weekly section">
              <SidebarButton
                type="button"
                $nested
                $active={onWeeklySchedule}
                onClick={() => go("/weekly-schedule")}
              >
                schedule
              </SidebarButton>
            </SidebarSubnav>
          </NavGroup>
          <NavGroup>
            <SidebarButton
              type="button"
              $active={onMonthly || onMonthlySchedule}
              onClick={() => go("/monthly")}
            >
              monthly
            </SidebarButton>
            <SidebarSubnav role="navigation" aria-label="Monthly section">
              <SidebarButton
                type="button"
                $nested
                $active={onMonthlySchedule}
                onClick={() => go("/monthly-schedule")}
              >
                schedule
              </SidebarButton>
            </SidebarSubnav>
          </NavGroup>
        </Sidebar>
        <Pane>{children}</Pane>
      </PageBody>
    </Shell>
  );
};

SidebarLayout.propTypes = {
  children: PropTypes.node,
  nav: PropTypes.node,
  action: PropTypes.node
};

export default SidebarLayout;
