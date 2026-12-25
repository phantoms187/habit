import PropTypes from "prop-types";
import { useState } from "react";
import { entryTint } from "../../utils/categories";
import { isAllDayEvent } from "../../utils/allDay";
import { withNextDayLabel } from "../../utils/scheduleTime";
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
import { DetailActions, DetailPanel, DetailTime } from "./DayAgenda.styles";

const formatRange = (startsAt, endsAt) =>
  withNextDayLabel(
    endsAt ? `${formatClock(startsAt)} – ${formatClock(endsAt)}` : formatClock(startsAt),
    startsAt,
    endsAt
  );

const timeText = (item) => (isAllDayEvent(item) ? "all day" : formatRange(item.starts_at, item.ends_at));

const DayAgendaEntry = ({
  item,
  onDelete,
  onEdit,
  expandOnClick = true,
  compact = false
}) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const [open, setOpen] = useState(false);
  const tint = entryTint(item);
  const timeLabel = timeText(item);
  const canEdit = typeof onEdit === "function";
  const showCardTime = !compact;
  const showCardLabel = !compact && Boolean(item.category);
  const showActions = !compact;

  const toggleExpand = (event) => {
    if (!expandOnClick) return;
    event.stopPropagation();
    setOpen((current) => !current);
  };

  const deleteItem = (event) => {
    event.stopPropagation();
    requestDelete(item.title, () => onDelete(item));
  };

  const editItem = (event) => {
    event.stopPropagation();
    setOpen(false);
    onEdit(item);
  };

  return (
    <>
      <ScheduleEntryCard $open={open} $category={item.category || ""} $color={tint}>
        <EntryChrome>
          <TitleToggle
            type="button"
            aria-expanded={expandOnClick ? open : undefined}
            tabIndex={expandOnClick ? undefined : -1}
            onClick={toggleExpand}
          >
            {item.title}
          </TitleToggle>
          {showActions ? (
            <MiniActions>
              {canEdit ? (
                <Button variant="icon" aria-label={`Edit ${item.title}`} onClick={editItem}>
                  ✎
                </Button>
              ) : null}
              <Button variant="remove" aria-label={`Remove ${item.title}`} onClick={deleteItem}>
                ×
              </Button>
            </MiniActions>
          ) : null}
        </EntryChrome>
        {showCardTime || showCardLabel ? (
          <EntryMeta>
            {showCardTime ? (
              <EntryTime
                type="button"
                aria-expanded={expandOnClick ? open : undefined}
                tabIndex={expandOnClick ? undefined : -1}
                onClick={toggleExpand}
              >
                {timeLabel}
              </EntryTime>
            ) : null}
            {showCardLabel ? (
              <CategoryTag $category={item.category} $color={tint || undefined}>
                {item.category}
              </CategoryTag>
            ) : null}
          </EntryMeta>
        ) : null}
        {open ? (
          compact ? (
            <DetailPanel role="dialog" aria-label={`${item.title} details`}>
              <DetailTime>{timeLabel}</DetailTime>
              {item.category ? (
                <CategoryTag $category={item.category} $color={tint || undefined}>
                  {item.category}
                </CategoryTag>
              ) : null}
              <p>{item.description?.trim() || "No description yet."}</p>
              <DetailActions>
                {canEdit ? (
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Edit ${item.title}`}
                    onClick={editItem}
                  >
                    Edit
                  </Button>
                ) : null}
                <Button type="button" variant="danger" aria-label={`Delete ${item.title}`} onClick={deleteItem}>
                  Delete
                </Button>
              </DetailActions>
            </DetailPanel>
          ) : (
            <Popover role="dialog" aria-label={`${item.title} description`}>
              {item.description?.trim() || "No description yet."}
            </Popover>
          )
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
    starts_at: PropTypes.string,
    ends_at: PropTypes.string,
    description: PropTypes.string,
    category: PropTypes.string,
    category_color: PropTypes.string
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onEdit: PropTypes.func,
  /** When false, title/time clicks bubble (e.g. monthly cell → day schedule). */
  expandOnClick: PropTypes.bool,
  /** Mobile day card: title and color only; click opens time, label, edit, and delete. */
  compact: PropTypes.bool
};

export default DayAgendaEntry;
