import PropTypes from "prop-types";
import Button from "../Button";
import { Row, Time, Title } from "./ScheduleItem.styles";

const formatRange = (startsAt, endsAt) => (endsAt ? `${startsAt} – ${endsAt}` : startsAt);

const ScheduleItem = ({ item, onDelete }) => (
  <Row>
    <Time>{formatRange(item.starts_at, item.ends_at)}</Time>
    <Title>{item.title}</Title>
    <Button variant="ghost" compact onClick={() => onDelete(item)}>
      Remove
    </Button>
  </Row>
);

ScheduleItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    starts_at: PropTypes.string.isRequired,
    ends_at: PropTypes.string
  }).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default ScheduleItem;
