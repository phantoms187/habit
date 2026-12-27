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
import { DetailActions, DetailPanel, DetailTime, EntrySummary, InlineEntryChrome } from "./DayAgenda.styles";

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
  compact = false,
  inlineDetails = false
}) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const [open, setOpen] = useState(false);
  const tint = entryTint(item);
  const timeLabel = timeText(item);
  const canEdit = typeof onEdit === "function";
  const showCardTime = inlineDetails || !compact;
  const showCardLabel = showCardTime && Boolean(item.category);
  const Chrome = inlineDetails ? InlineEntryChrome : EntryChrome;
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

  const titleToggle = (
    <TitleToggle
      type="button"
      aria-expanded={expandOnClick ? open : undefined}
      tabIndex={expandOnClick ? undefined : -1}
      onClick={toggleExpand}
    >
      {item.title}
    </TitleToggle>
  );

  const cardDetails = (
    <>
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
    </>
  );

  return (
    <>
      <ScheduleEntryCard
        data-agenda-entry=""
        $open={open}
        $category={item.category || ""}
        $color={tint}
      >
        <Chrome>
          {inlineDetails ? (
            <EntrySummary>
              {titleToggle}
              {cardDetails}
            </EntrySummary>
          ) : (
            titleToggle
          )}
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
        </Chrome>
        {!inlineDetails && (showCardTime || showCardLabel) ? (
          <EntryMeta>{cardDetails}</EntryMeta>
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
  /** Mobile day card: keep actions in the expandable details panel. */
  compact: PropTypes.bool,
  /** Daily/weekly agenda: show title, time and category in the same row. */
  inlineDetails: PropTypes.bool
};

export default DayAgendaEntry;
