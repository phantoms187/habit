import PropTypes from "prop-types";
import Button from "../Button";
import { Controls, DateLabel, Wrapper } from "./DayPicker.styles";

const formatDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

const shiftDate = (isoDate, amount) => {
  const next = new Date(`${isoDate}T00:00:00`);
  next.setDate(next.getDate() + amount);
  return next.toISOString().slice(0, 10);
};

const DayPicker = ({ date, onChange, today }) => (
  <Wrapper>
    <Controls>
      <Button variant="ghost" compact onClick={() => onChange(shiftDate(date, -1))}>
        Previous
      </Button>
      <DateLabel>{formatDate(date)}</DateLabel>
      <Button variant="ghost" compact onClick={() => onChange(shiftDate(date, 1))}>
        Next
      </Button>
    </Controls>
    <Button compact onClick={() => onChange(today)}>
      Today
    </Button>
  </Wrapper>
);

DayPicker.propTypes = {
  date: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  today: PropTypes.string.isRequired
};

export default DayPicker;
