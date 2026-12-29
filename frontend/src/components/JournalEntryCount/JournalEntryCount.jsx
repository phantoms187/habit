import PropTypes from "prop-types";
import { Count } from "./JournalEntryCount.styles";

const JournalEntryCount = ({ count, compact = false, loaded = true }) => {
  if (!loaded) return <Count $compact={compact} aria-hidden="true" />;

  const label =
    count === 0 ? "No journal entries" : `${count} journal ${count === 1 ? "entry" : "entries"}`;

  return (
    <Count role="img" $compact={compact} $empty={count === 0} aria-label={label}>
      {count === 0 ? "—" : count}
    </Count>
  );
};

JournalEntryCount.propTypes = {
  count: PropTypes.number.isRequired,
  compact: PropTypes.bool,
  /** Keeps the cell layout stable without showing a count before data arrives. */
  loaded: PropTypes.bool
};

export default JournalEntryCount;
