import PropTypes from "prop-types";
import Card from "../Card";
import { formatClock } from "../TimePicker/TimePicker";
import { Marker } from "../ScheduleList/ScheduleList.styles";
import { buildRoundedGaps, formatGapDuration } from "../../utils/gapRounding";
import DayAgendaEntry from "./DayAgendaEntry";
import { Empty, GapBlock, Stack } from "./DayAgenda.styles";

const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const DayAgenda = ({ title, items, onDelete, wakeAt = "", bedAt = "" }) => {
  const sorted = sortByStart(items);
  const empty = sorted.length === 0;
  const gaps = buildRoundedGaps(sorted, wakeAt, bedAt);
  const gapsByBefore = new Map(
    gaps.filter((gap) => gap.afterId != null).map((gap) => [gap.afterId, gap])
  );
  const trailingGap = gaps.find((gap) => gap.afterId == null);
  const showWake = VALID_TIME.test(wakeAt || "");

  return (
    <Card title={title} empty={empty}>
      {showWake ? <Marker>{`${formatClock(wakeAt)} - Wake Up`}</Marker> : null}
      {empty ? (
        <Empty>Nothing scheduled.</Empty>
      ) : (
        <Stack>
          {sorted.map((item) => (
            <div key={item.id}>
              {gapsByBefore.has(item.id) ? (
                <GapBlock role="status">
                  {formatGapDuration(gapsByBefore.get(item.id).minutes)} unassigned
                </GapBlock>
              ) : null}
              <DayAgendaEntry item={item} onDelete={onDelete} />
            </div>
          ))}
          {trailingGap ? (
            <GapBlock role="status">
              {formatGapDuration(trailingGap.minutes)} unassigned
            </GapBlock>
          ) : null}
        </Stack>
      )}
      {VALID_TIME.test(bedAt || "") ? (
        <Marker>{`${formatClock(bedAt)} - Bed Time`}</Marker>
      ) : null}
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
