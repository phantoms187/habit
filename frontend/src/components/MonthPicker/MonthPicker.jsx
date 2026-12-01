import PropTypes from "prop-types";
import { formatMonthLabel, shiftMonth } from "../../utils/localDate";
import Button from "../Button";
import { Controls, DateLabel, HeaderNavButton } from "../DayPicker/DayPicker.styles";
import { HeaderNextArrow, HeaderPrevArrow } from "../DayPicker/headerNavArrows";

const MonthPicker = ({ monthStart, onChange, variant = "page" }) => {
  const onHeader = variant === "header";
  const label = formatMonthLabel(monthStart);

  const prev = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Previous"
      onClick={() => onChange(shiftMonth(monthStart, -1))}
    >
      <HeaderPrevArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftMonth(monthStart, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Next"
      onClick={() => onChange(shiftMonth(monthStart, 1))}
    >
      <HeaderNextArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftMonth(monthStart, 1))}>
      Next
    </Button>
  );

  return (
    <Controls>
      {prev}
      <DateLabel $onHeader={onHeader}>{label}</DateLabel>
      {next}
    </Controls>
  );
};

MonthPicker.propTypes = {
  monthStart: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(["page", "header"])
};

export default MonthPicker;
