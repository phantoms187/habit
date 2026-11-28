import PropTypes from "prop-types";
import { formatWeekRangeLabel, shiftWeekSunday } from "../../utils/localDate";
import Button from "../Button";
import { Controls, DateLabel, HeaderNavButton } from "../DayPicker/DayPicker.styles";

const WeekPicker = ({ weekStart, onChange, variant = "page" }) => {
  const onHeader = variant === "header";

  const prev = onHeader ? (
    <HeaderNavButton type="button" onClick={() => onChange(shiftWeekSunday(weekStart, -1))}>
      Previous
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftWeekSunday(weekStart, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton type="button" onClick={() => onChange(shiftWeekSunday(weekStart, 1))}>
      Next
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftWeekSunday(weekStart, 1))}>
      Next
    </Button>
  );

  return (
    <Controls>
      {prev}
      <DateLabel $onHeader={onHeader} $allowWrap>
        {formatWeekRangeLabel(weekStart)}
      </DateLabel>
      {next}
    </Controls>
  );
};

WeekPicker.propTypes = {
  weekStart: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(["page", "header"])
};

export default WeekPicker;
