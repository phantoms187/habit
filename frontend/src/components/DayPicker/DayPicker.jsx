import PropTypes from "prop-types";
import Button from "../Button";
import { Controls, DateLabel } from "./DayPicker.styles";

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

const DayPicker = ({ date, onChange, variant = "page" }) => {
  const onHeader = variant === "header";
  const buttonVariant = onHeader ? "header" : "ghost";

  return (
    <Controls>
      <Button variant={buttonVariant} compact onClick={() => onChange(shiftDate(date, -1))}>
        Previous
      </Button>
      <DateLabel $onHeader={onHeader}>{formatDate(date)}</DateLabel>
      <Button variant={buttonVariant} compact onClick={() => onChange(shiftDate(date, 1))}>
        Next
      </Button>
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
