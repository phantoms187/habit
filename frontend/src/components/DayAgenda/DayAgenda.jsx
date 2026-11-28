import PropTypes from "prop-types";
import Card from "../Card";
import DayAgendaEntry from "./DayAgendaEntry";
import { Empty, Stack } from "./DayAgenda.styles";

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const DayAgenda = ({ title, items, onDelete }) => {
  const sorted = sortByStart(items);
  const empty = sorted.length === 0;

  return (
    <Card title={title} empty={empty}>
      {empty ? (
        <Empty>Nothing scheduled.</Empty>
      ) : (
        <Stack>
          {sorted.map((item) => (
            <DayAgendaEntry key={item.id} item={item} onDelete={onDelete} />
          ))}
        </Stack>
      )}
    </Card>
  );
};

DayAgenda.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      starts_at: PropTypes.string.isRequired,
      ends_at: PropTypes.string,
      category: PropTypes.string,
      category_color: PropTypes.string
    })
  ).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default DayAgenda;
