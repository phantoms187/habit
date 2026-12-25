import PropTypes from "prop-types";
import { entryTint } from "../../utils/categories";
import { withNextDayLabel } from "../../utils/scheduleTime";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import { Category, Row, Time, Title } from "./ScheduleItem.styles";

const formatClock = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return value;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour = hour24 % 12 || 12;
  return `${hour}:${match[2]} ${suffix}`;
};

const formatRange = (startsAt, endsAt) =>
  withNextDayLabel(
    endsAt ? `${formatClock(startsAt)} – ${formatClock(endsAt)}` : formatClock(startsAt),
    startsAt,
    endsAt
  );

const ScheduleItem = ({ item, onDelete }) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const tint = entryTint(item);

  return (
    <>
      <Row>
        <Time>{formatRange(item.starts_at, item.ends_at)}</Time>
        <Title>{item.title}</Title>
        {item.category ? (
          <Category $category={item.category} $color={tint || undefined}>
            {item.category}
          </Category>
        ) : null}
        <Button
          variant="remove"
          aria-label="Remove"
          onClick={() => requestDelete(item.title, () => onDelete(item))}
        >
          ×
        </Button>
      </Row>
      {dialog}
    </>
  );
};

ScheduleItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    starts_at: PropTypes.string.isRequired,
    ends_at: PropTypes.string,
    category: PropTypes.string,
    category_color: PropTypes.string
  }).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default ScheduleItem;
