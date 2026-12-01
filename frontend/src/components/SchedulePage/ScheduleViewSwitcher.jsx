import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { ViewButton, ViewLabelRest, ViewSwitcher } from "./SchedulePage.styles";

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

/** Compact stem (first 2 letters) + hover/focus fan-out of the rest. */
const CompactLabel = ({ label }) => {
  const head = label.slice(0, 2);
  const rest = label.slice(2);
  return (
    <>
      <span>{head}</span>
      {rest ? <ViewLabelRest aria-hidden="true">{rest}</ViewLabelRest> : null}
    </>
  );
};

CompactLabel.propTypes = {
  label: PropTypes.string.isRequired
};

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
            aria-label={view.label}
            aria-selected={active}
            $active={active}
            onClick={() => {
              if (!active) navigate(`${basePath}/${view.id}`);
            }}
          >
            <CompactLabel label={view.label} />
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
