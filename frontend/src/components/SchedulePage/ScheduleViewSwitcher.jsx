import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { ViewButton, ViewSwitcher } from "./SchedulePage.styles";

export const SCHEDULE_VIEWS = [
  { id: "daily", label: "Daily", path: "/schedule/daily" },
  { id: "weekly", label: "Weekly", path: "/schedule/weekly" },
  { id: "monthly", label: "Monthly", path: "/schedule/monthly" },
  { id: "agenda", label: "Agenda", path: "/schedule/agenda" }
];

const ScheduleViewSwitcher = ({ activeView }) => {
  const navigate = useNavigate();

  return (
    <ViewSwitcher role="tablist" aria-label="Schedule views">
      {SCHEDULE_VIEWS.map((view) => {
        const active = view.id === activeView;
        return (
          <ViewButton
            key={view.id}
            type="button"
            role="tab"
            aria-selected={active}
            $active={active}
            onClick={() => {
              if (!active) navigate(view.path);
            }}
          >
            {view.label}
          </ViewButton>
        );
      })}
    </ViewSwitcher>
  );
};

ScheduleViewSwitcher.propTypes = {
  activeView: PropTypes.oneOf(SCHEDULE_VIEWS.map((view) => view.id)).isRequired
};

export default ScheduleViewSwitcher;
