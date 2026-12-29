import PropTypes from "prop-types";
import { Count } from "./JournalEntryCount.styles";

const JournalEntryCount = ({ count, compact = false, loaded = true }) =>
  !loaded ? (
    <Count $compact={compact} aria-hidden="true" />
  ) : (
  <Count
    role="img"
    $compact={compact}
    $empty={count === 0}
    aria-label={count === 0 ? "No journal entries" : `${count} journal ${count === 1 ? "entry" : "entries"}`}
  >
    <span aria-hidden="true">{count === 0 ? "—" : count}</span>
  </Count>
  );

JournalEntryCount.propTypes = {
  count: PropTypes.number.isRequired,
  compact: PropTypes.bool,
  /** Keeps the cell layout stable without showing a count before data arrives. */
  loaded: PropTypes.bool
};

export default JournalEntryCount;
