import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Shell } from "../AppLayout/AppLayout.styles";
import Header from "../Header";
import { PageBody, Pane, Sidebar, SidebarButton } from "./SidebarLayout.styles";

const SidebarLayout = ({ children, nav = null, action = null }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const onDaily = pathname === "/daily";
  const onSchedule = pathname === "/schedule";

  return (
    <Shell>
      <Header nav={nav} action={action} />
      <PageBody>
        <Sidebar aria-label="App navigation">
          <SidebarButton type="button" $active={onDaily} onClick={() => navigate("/daily")}>
            daily
          </SidebarButton>
          <SidebarButton
            type="button"
            $active={onSchedule}
            onClick={() => navigate("/schedule")}
          >
            schedule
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
