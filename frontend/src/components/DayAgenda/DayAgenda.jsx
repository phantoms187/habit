import PropTypes from "prop-types";
import Card from "../Card";
import { formatClock } from "../TimePicker/TimePicker";
import DayAgendaEntry from "./DayAgendaEntry";
import { BedMarker, Empty, Stack, WakeMarker } from "./DayAgenda.styles";

const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const DayAgenda = ({ title, items, onDelete, wakeAt = "", bedAt = "" }) => {
  const sorted = sortByStart(items);
  const empty = sorted.length === 0;
  const showWake = VALID_TIME.test(wakeAt || "");
  const showBed = VALID_TIME.test(bedAt || "");

  return (
    <Card title={title} empty={empty}>
      {showWake ? <WakeMarker>{`${formatClock(wakeAt)} - Wake Up`}</WakeMarker> : null}
      {empty ? (
        <Empty>Nothing scheduled.</Empty>
      ) : (
        <Stack>
          {sorted.map((item) => (
            <DayAgendaEntry key={item.id} item={item} onDelete={onDelete} />
          ))}
        </Stack>
      )}
      {showBed ? <BedMarker>{`${formatClock(bedAt)} - Bed Time`}</BedMarker> : null}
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
  onDelete: PropTypes.func.isRequired,
  wakeAt: PropTypes.string,
  bedAt: PropTypes.string
};

export default DayAgenda;
