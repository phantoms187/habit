import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  daysOfMonthGrid,
  formatLocalIsoDate,
  formatMonthLabel,
  isSameMonth,
  localIsoDate,
  parseLocalIsoDate,
  shiftLocalIsoDate,
  shiftMonth,
  startOfMonth
} from "../../utils/localDate";
import Button from "../Button";
import AnchoredPickerPopover from "./AnchoredPickerPopover";
import {
  Controls,
  DateLabel,
  DayCellButton,
  DayGrid,
  HeaderNavButton,
  LabelAnchor,
  PickerNavButton,
  PickerToolbarGroup,
  PickerToolbarLabel,
  PickerToolbarSplit,
  WeekdayLabel,
  WeekdayRow,
  WeekLabelStack
} from "./DayPicker.styles";
import { HeaderNextArrow, HeaderPrevArrow } from "./headerNavArrows";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Full weekday alone — e.g. Monday. */
const formatWeekday = (isoDate) => formatLocalIsoDate(isoDate, { weekday: "long" });

/** Abbreviated month + day — e.g. Dec 14. */
const formatMonthDay = (isoDate) =>
  formatLocalIsoDate(isoDate, { month: "short", day: "numeric" });

/** Accessible full date (year lives under Today in the header corner). */
const formatDate = (isoDate) => {
  const year = parseLocalIsoDate(isoDate).getFullYear();
  return `${formatWeekday(isoDate)}, ${formatMonthDay(isoDate)}, ${year}`;
};

const DayPicker = ({ date, onChange, today: todayProp, variant = "page" }) => {
  const onHeader = variant === "header";
  const today = todayProp || localIsoDate();
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(date));
  const rootRef = useRef(null);
  const anchorRef = useRef(null);

  useEffect(() => {
    setViewMonth(startOfMonth(date));
  }, [date]);

  useEffect(() => {
    if (!open) return undefined;

    const closeOnClickAway = (event) => {
      const target = event.target;
      if (rootRef.current?.contains(target)) return;
      if (target?.closest?.('[data-picker-popover="true"]')) return;
      setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnClickAway);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnClickAway);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const prev = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Previous"
      onClick={() => onChange(shiftLocalIsoDate(date, -1))}
    >
      <HeaderPrevArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftLocalIsoDate(date, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Next"
      onClick={() => onChange(shiftLocalIsoDate(date, 1))}
    >
      <HeaderNextArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftLocalIsoDate(date, 1))}>
      Next
    </Button>
  );

  const viewYear = parseLocalIsoDate(viewMonth).getFullYear();
  const monthName = parseLocalIsoDate(viewMonth).toLocaleDateString("en-US", { month: "short" });
  const gridDates = daysOfMonthGrid(viewMonth);

  const selectDay = (nextDate) => {
    onChange(nextDate);
    setOpen(false);
  };

  return (
    <Controls ref={rootRef} $onHeader={onHeader}>
      {prev}
      <LabelAnchor ref={anchorRef}>
        <WeekLabelStack
          as="button"
          type="button"
          $clickable
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Choose date, currently ${formatDate(date)}`}
          onClick={() => setOpen((current) => !current)}
        >
          <DateLabel as="span" $onHeader={onHeader}>
            {formatWeekday(date)}
          </DateLabel>
          <DateLabel as="span" $onHeader={onHeader} $tone="weekRange">
            {formatMonthDay(date)}
          </DateLabel>
        </WeekLabelStack>
        <AnchoredPickerPopover
          anchorRef={anchorRef}
          open={open}
          role="dialog"
          aria-label="Choose a date"
          data-picker-popover="true"
        >
          <PickerToolbarSplit>
            <PickerToolbarGroup role="group" aria-label="Month">
              <PickerNavButton
                type="button"
                aria-label="Previous month"
                onClick={() => setViewMonth((current) => shiftMonth(current, -1))}
              >
                <HeaderPrevArrow />
              </PickerNavButton>
              <PickerToolbarLabel>{monthName}</PickerToolbarLabel>
              <PickerNavButton
                type="button"
                aria-label="Next month"
                onClick={() => setViewMonth((current) => shiftMonth(current, 1))}
              >
                <HeaderNextArrow />
              </PickerNavButton>
            </PickerToolbarGroup>
            <PickerToolbarGroup role="group" aria-label="Year">
              <PickerNavButton
                type="button"
                aria-label="Previous year"
                onClick={() => setViewMonth((current) => shiftMonth(current, -12))}
              >
                <HeaderPrevArrow />
              </PickerNavButton>
              <PickerToolbarLabel>{viewYear}</PickerToolbarLabel>
              <PickerNavButton
                type="button"
                aria-label="Next year"
                onClick={() => setViewMonth((current) => shiftMonth(current, 12))}
              >
                <HeaderNextArrow />
              </PickerNavButton>
            </PickerToolbarGroup>
          </PickerToolbarSplit>
          <WeekdayRow>
            {WEEKDAYS.map((weekday) => (
              <WeekdayLabel key={weekday}>{weekday}</WeekdayLabel>
            ))}
          </WeekdayRow>
          <DayGrid role="grid" aria-label={formatMonthLabel(viewMonth)}>
            {gridDates.map((gridDate) => {
              const dayNumber = parseLocalIsoDate(gridDate).getDate();
              const selected = gridDate === date;
              const outside = !isSameMonth(gridDate, viewMonth);
              return (
                <DayCellButton
                  key={gridDate}
                  type="button"
                  aria-label={formatDate(gridDate)}
                  aria-current={gridDate === today ? "date" : undefined}
                  aria-pressed={selected}
                  $selected={selected}
                  $today={gridDate === today}
                  $outside={outside}
                  onClick={() => selectDay(gridDate)}
                >
                  {dayNumber}
                </DayCellButton>
              );
            })}
          </DayGrid>
        </AnchoredPickerPopover>
      </LabelAnchor>
      {next}
    </Controls>
  );
};

DayPicker.propTypes = {
  date: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  today: PropTypes.string,
  variant: PropTypes.oneOf(["page", "header"])
};

export default DayPicker;
