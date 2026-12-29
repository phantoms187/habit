import { useId } from "react";
import PropTypes from "prop-types";
import EntryList from "../EntryList/EntryList";
import { Column, Columns, Panel, PanelTitle } from "./WeekPlanColumns.styles";

export const PLAN_CATEGORIES = ["personal", "work", "family", "dogs"];

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

/** Weekly planning entries, one text-entry column per category. */
const WeekPlanColumns = ({ weekStart, plans, onAdd, onDelete }) => {
  const titleId = useId();

  return (
    <Panel role="group" aria-labelledby={titleId}>
      <PanelTitle id={titleId}>Things I do to make this week great</PanelTitle>
      <Columns>
        {PLAN_CATEGORIES.map((category) => {
          const label = capitalize(category);
          return (
            <Column key={category} role="group" aria-label={label}>
              <EntryList
                key={`plan-${category}-${weekStart}`}
                id={`plan-${category}`}
                title={label}
                empty={`No ${category} plans yet.`}
                fieldLabel={`${label} plan for this week`}
                addLabel={`Add ${label}`}
                placeholder="Add a plan"
                items={plans[category] || []}
                onAdd={(title) => onAdd(`plan_${category}`, title)}
                onDelete={onDelete}
                showAdd
              />
            </Column>
          );
        })}
      </Columns>
    </Panel>
  );
};

WeekPlanColumns.propTypes = {
  weekStart: PropTypes.string.isRequired,
  plans: PropTypes.objectOf(
    PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.number.isRequired,
        title: PropTypes.string.isRequired
      })
    )
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default WeekPlanColumns;
