import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Header from "../Header";
import {
  NavGroup,
  PageBody,
  Pane,
  Sidebar,
  SidebarButton,
  SidebarSubnav
} from "./SidebarLayout.styles";

const SidebarLayout = ({ children, nav = null, action = null }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const onDaily = pathname === "/daily";
  const onSchedule = pathname === "/schedule";
  const onWeekly = pathname === "/weekly";
  const onWeeklySchedule = pathname === "/weekly-schedule";
  const onMonthly = pathname === "/monthly";

  return (
    <Shell>
      <Header nav={nav} action={action} />
      <PageBody>
        <Sidebar aria-label="App navigation">
          <NavGroup>
            <SidebarButton
              type="button"
              $active={onDaily || onSchedule}
              onClick={() => navigate("/daily")}
            >
              daily
            </SidebarButton>
            <SidebarSubnav role="navigation" aria-label="Daily section">
              <SidebarButton
                type="button"
                $nested
                $active={onSchedule}
                onClick={() => navigate("/schedule")}
              >
                schedule
              </SidebarButton>
            </SidebarSubnav>
          </NavGroup>
          <NavGroup>
            <SidebarButton
              type="button"
              $active={onWeekly || onWeeklySchedule}
              onClick={() => navigate("/weekly")}
            >
              weekly
            </SidebarButton>
            <SidebarSubnav role="navigation" aria-label="Weekly section">
              <SidebarButton
                type="button"
                $nested
                $active={onWeeklySchedule}
                onClick={() => navigate("/weekly-schedule")}
              >
                schedule
              </SidebarButton>
            </SidebarSubnav>
          </NavGroup>
          <SidebarButton type="button" $active={onMonthly} onClick={() => navigate("/monthly")}>
            monthly
          </SidebarButton>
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
