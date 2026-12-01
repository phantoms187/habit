import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { ViewButton, ViewSwitcher } from "./SchedulePage.styles";

export const TIMEFRAME_VIEWS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "agenda", label: "Agenda" }
];

/** @deprecated use TIMEFRAME_VIEWS */
export const SCHEDULE_VIEWS = TIMEFRAME_VIEWS.map((view) => ({
  ...view,
  path: `/schedule/${view.id}`
}));

const ScheduleViewSwitcher = ({
  activeView,
  basePath = "/schedule",
  ariaLabel = "Schedule views"
}) => {
  const navigate = useNavigate();

  return (
    <ViewSwitcher role="tablist" aria-label={ariaLabel}>
      {TIMEFRAME_VIEWS.map((view) => {
        const active = view.id === activeView;
        return (
          <ViewButton
            key={view.id}
            type="button"
            role="tab"
            aria-selected={active}
            $active={active}
            onClick={() => {
              if (!active) navigate(`${basePath}/${view.id}`);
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
  activeView: PropTypes.oneOf(TIMEFRAME_VIEWS.map((view) => view.id)).isRequired,
  basePath: PropTypes.string,
  ariaLabel: PropTypes.string
};

export default ScheduleViewSwitcher;
