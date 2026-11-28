import PropTypes from "prop-types";
import { formatLocalIsoDate, shiftLocalIsoDate } from "../../utils/localDate";
import Button from "../Button";
import { Controls, DateLabel, HeaderNavButton } from "./DayPicker.styles";

const formatDate = (isoDate) =>
  formatLocalIsoDate(isoDate, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

const DayPicker = ({ date, onChange, variant = "page" }) => {
  const onHeader = variant === "header";

  const prev = onHeader ? (
    <HeaderNavButton type="button" onClick={() => onChange(shiftLocalIsoDate(date, -1))}>
      Previous
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftLocalIsoDate(date, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton type="button" onClick={() => onChange(shiftLocalIsoDate(date, 1))}>
      Next
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftLocalIsoDate(date, 1))}>
      Next
    </Button>
  );

  return (
    <Controls>
      {prev}
      <DateLabel $onHeader={onHeader}>{formatDate(date)}</DateLabel>
      {next}
    </Controls>
  );
};

DayPicker.propTypes = {
  date: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  today: PropTypes.string,
  variant: PropTypes.oneOf(["page", "header"])
};

export default DayPicker;
