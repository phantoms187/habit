import PropTypes from "prop-types";
import { entryTint } from "../../utils/categories";
import { CompactEntry } from "./MonthlySchedulePage.styles";

/** Title and category color only — the compact monthly activity chip. */
const MonthlyCompactEntry = ({ item }) => {
  const tint = entryTint(item);

  return (
    <CompactEntry $category={item.category || ""} $color={tint} title={item.title}>
      {item.title}
    </CompactEntry>
  );
};

MonthlyCompactEntry.propTypes = {
  item: PropTypes.shape({
    title: PropTypes.string.isRequired,
    category: PropTypes.string,
    category_color: PropTypes.string
  }).isRequired
};

export default MonthlyCompactEntry;
