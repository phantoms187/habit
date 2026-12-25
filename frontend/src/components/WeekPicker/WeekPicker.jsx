import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  daysOfMonthGrid,
  formatLocalIsoDate,
  formatMonthLabel,
  formatWeekRangeLabel,
  isSameMonth,
  localIsoDate,
  parseLocalIsoDate,
  shiftMonth,
  shiftWeekSunday,
  startOfMonth,
  startOfWeekSunday,
  weekRangeLabelParts
} from "../../utils/localDate";
import Button from "../Button";
import AnchoredPickerPopover from "../DayPicker/AnchoredPickerPopover";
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
} from "../DayPicker/DayPicker.styles";
import { HeaderNextArrow, HeaderPrevArrow } from "../DayPicker/headerNavArrows";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const OrdinalDate = ({ weekday, month, day, suffix }) => (
  <>
    {`${weekday}, ${month} ${day}`}
    <sup>{suffix}</sup>
  </>
);

OrdinalDate.propTypes = {
  weekday: PropTypes.string.isRequired,
  month: PropTypes.string.isRequired,
  day: PropTypes.number.isRequired,
  suffix: PropTypes.string.isRequired
};

const WeekPicker = ({ weekStart, onChange, today: todayProp, variant = "page" }) => {
  const onHeader = variant === "header";
  const today = todayProp || localIsoDate();
  const selectedWeekStart = startOfWeekSunday(weekStart);
  const { week, year, start, end } = weekRangeLabelParts(weekStart);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(selectedWeekStart));
  const [hoveredWeekStart, setHoveredWeekStart] = useState(null);
  const rootRef = useRef(null);
  const anchorRef = useRef(null);

  useEffect(() => {
    setViewMonth(startOfMonth(startOfWeekSunday(weekStart)));
  }, [weekStart]);

  useEffect(() => {
    if (!open) {
      setHoveredWeekStart(null);
      return undefined;
    }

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
      onClick={() => onChange(shiftWeekSunday(weekStart, -1))}
    >
      <HeaderPrevArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftWeekSunday(weekStart, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Next"
      onClick={() => onChange(shiftWeekSunday(weekStart, 1))}
    >
      <HeaderNextArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftWeekSunday(weekStart, 1))}>
      Next
    </Button>
  );

  const viewYear = parseLocalIsoDate(viewMonth).getFullYear();
  const monthName = parseLocalIsoDate(viewMonth).toLocaleDateString("en-US", { month: "short" });
  const gridDates = daysOfMonthGrid(viewMonth);
  const weekLabel = `Week ${week}`;
  const rangeLabel = formatWeekRangeLabel(weekStart);

  const selectWeek = (isoDate) => {
    onChange(startOfWeekSunday(isoDate));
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
          aria-label={`Choose week, currently ${rangeLabel}`}
          onClick={() => setOpen((current) => !current)}
        >
          <DateLabel as="span" $onHeader={onHeader}>
            {weekLabel}
          </DateLabel>
          <DateLabel as="span" $onHeader={onHeader} $allowWrap $tone="weekRange">
            <OrdinalDate {...start} />
            {" - "}
            <OrdinalDate {...end} />
            {`, ${year}`}
          </DateLabel>
        </WeekLabelStack>
        <AnchoredPickerPopover
          anchorRef={anchorRef}
          open={open}
          role="dialog"
          aria-label="Choose a week"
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
          <DayGrid
            role="grid"
            aria-label={formatMonthLabel(viewMonth)}
            onMouseLeave={() => setHoveredWeekStart(null)}
          >
            {gridDates.map((gridDate) => {
              const dayNumber = parseLocalIsoDate(gridDate).getDate();
              const cellWeekStart = startOfWeekSunday(gridDate);
              const weekSelected = cellWeekStart === selectedWeekStart;
              const weekHovered = Boolean(
                hoveredWeekStart && cellWeekStart === hoveredWeekStart && !weekSelected
              );
              const outside = !isSameMonth(gridDate, viewMonth);
              return (
                <DayCellButton
                  key={gridDate}
                  type="button"
                  aria-label={`Select week of ${formatLocalIsoDate(cellWeekStart, {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                  })}`}
                  aria-current={gridDate === today ? "date" : undefined}
                  aria-pressed={weekSelected}
                  $weekSelected={weekSelected}
                  $weekHovered={weekHovered}
                  $today={gridDate === today}
                  $outside={outside}
                  onMouseEnter={() => setHoveredWeekStart(cellWeekStart)}
                  onFocus={() => setHoveredWeekStart(cellWeekStart)}
                  onClick={() => selectWeek(gridDate)}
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

WeekPicker.propTypes = {
  weekStart: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  today: PropTypes.string,
  variant: PropTypes.oneOf(["page", "header"])
};

export default WeekPicker;
