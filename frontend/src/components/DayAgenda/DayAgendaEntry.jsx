import PropTypes from "prop-types";
import { useState } from "react";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import { formatClock } from "../TimePicker/TimePicker";
import {
  CategoryTag,
  EntryChrome,
  EntryMeta,
  EntryTime,
  MiniActions,
  Popover,
  ScheduleEntryCard,
  TitleToggle
} from "../ScheduleList/ScheduleList.styles";

const PRESET_CATEGORIES = ["work", "dogs", "music", "health", "growth"];
const DEFAULT_CUSTOM_COLOR = "#D6D6D6";

/** Prefer explicit hex (custom tags + Google classic palette); else custom default. */
const entryTint = (item) => {
  if (item.category_color) return item.category_color;
  if (!item.category) return "";
  const isPreset = PRESET_CATEGORIES.includes(item.category);
  if (!isPreset) return DEFAULT_CUSTOM_COLOR;
  return "";
};

const formatRange = (startsAt, endsAt) =>
  endsAt ? `${formatClock(startsAt)} – ${formatClock(endsAt)}` : formatClock(startsAt);

const DayAgendaEntry = ({ item, onDelete }) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const [open, setOpen] = useState(false);
  const tint = entryTint(item);
  const timeLabel = formatRange(item.starts_at, item.ends_at);

  return (
    <>
      <ScheduleEntryCard
        $open={open}
        $category={item.category || ""}
        $color={tint}
      >
        <EntryChrome>
          <TitleToggle
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
          >
            {item.title}
          </TitleToggle>
          <MiniActions>
            <Button
              variant="remove"
              aria-label={`Remove ${item.title}`}
              onClick={() => requestDelete(item.title, () => onDelete(item))}
            >
              ×
            </Button>
          </MiniActions>
        </EntryChrome>
        <EntryMeta>
          <EntryTime
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
          >
            {timeLabel}
          </EntryTime>
          {item.category ? (
            <CategoryTag $category={item.category} $color={tint || undefined}>
              {item.category}
            </CategoryTag>
          ) : null}
        </EntryMeta>
        {open ? (
          <Popover role="dialog" aria-label={`${item.title} description`}>
            {item.description?.trim() || "No description yet."}
          </Popover>
        ) : null}
      </ScheduleEntryCard>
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
    description: PropTypes.string,
    category: PropTypes.string,
    category_color: PropTypes.string
  }).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default DayAgendaEntry;
