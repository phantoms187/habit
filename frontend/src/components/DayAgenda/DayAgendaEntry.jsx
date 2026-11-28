import PropTypes from "prop-types";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import { Entry, Header, Time, Title } from "./DayAgenda.styles";

const formatClock = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return value;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour = hour24 % 12 || 12;
  return `${hour}:${match[2]} ${suffix}`;
};

const formatRange = (startsAt, endsAt) =>
  endsAt ? `${formatClock(startsAt)} – ${formatClock(endsAt)}` : formatClock(startsAt);

const PRESET_CATEGORIES = new Set(["work", "dogs", "music", "health", "growth"]);

const DayAgendaEntry = ({ item, onDelete }) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const category = item.category || null;
  const customColor =
    category && !PRESET_CATEGORIES.has(category) ? item.category_color || null : null;

  return (
    <>
      <Entry $category={category} $color={customColor}>
        <Header>
          <Title>{item.title}</Title>
          <Button
            variant="remove"
            aria-label="Remove"
            onClick={() => requestDelete(item.title, () => onDelete(item))}
          >
            ×
          </Button>
        </Header>
        <Time>{formatRange(item.starts_at, item.ends_at)}</Time>
      </Entry>
      {dialog}
    </>
  );
};

DayAgendaEntry.propTypes = {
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

export default DayAgendaEntry;
