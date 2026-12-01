import PropTypes from "prop-types";
import { shiftWeekSunday, weekRangeLabelParts } from "../../utils/localDate";
import Button from "../Button";
import {
  Controls,
  DateLabel,
  HeaderNavButton,
  WeekLabelStack
} from "../DayPicker/DayPicker.styles";
import { HeaderNextArrow, HeaderPrevArrow } from "../DayPicker/headerNavArrows";

const OrdinalDate = ({ weekday, month, day, suffix }) => (
  <>
    {`${weekday}, ${month} ${day}`}
    <sup>{suffix}</sup>
  </>
);

OrdinalDate.propTypes = {
  weekday: PropTypes.string.isRequired,
  month: PropTypes.string.isRequired,
  day: PropTypes.number.isRequired,
  suffix: PropTypes.string.isRequired
};

const WeekPicker = ({ weekStart, onChange, variant = "page" }) => {
  const onHeader = variant === "header";
  const { week, year, start, end } = weekRangeLabelParts(weekStart);

  const prev = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Previous"
      onClick={() => onChange(shiftWeekSunday(weekStart, -1))}
    >
      <HeaderPrevArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftWeekSunday(weekStart, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Next"
      onClick={() => onChange(shiftWeekSunday(weekStart, 1))}
    >
      <HeaderNextArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftWeekSunday(weekStart, 1))}>
      Next
    </Button>
  );

  return (
    <Controls>
      {prev}
      <WeekLabelStack>
        <DateLabel $onHeader={onHeader}>{`Week ${week}`}</DateLabel>
        <DateLabel $onHeader={onHeader} $allowWrap $tone="weekRange">
          <OrdinalDate {...start} />
          {" - "}
          <OrdinalDate {...end} />
          {`, ${year}`}
        </DateLabel>
      </WeekLabelStack>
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
