import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { formatMonthLabel, localIsoDate, parseLocalIsoDate, shiftMonth, startOfMonth } from "../../utils/localDate";
import Button from "../Button";
import AnchoredPickerPopover from "../DayPicker/AnchoredPickerPopover";
import {
  Controls,
  DateLabelButton,
  HeaderNavButton,
  LabelAnchor,
  MonthCellButton,
  MonthGrid,
  PickerNavButton,
  PickerToolbar,
  PickerToolbarLabel
} from "../DayPicker/DayPicker.styles";
import { HeaderNextArrow, HeaderPrevArrow } from "../DayPicker/headerNavArrows";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

const MonthPicker = ({ monthStart, onChange, variant = "page" }) => {
  const onHeader = variant === "header";
  const selectedMonth = parseLocalIsoDate(startOfMonth(monthStart));
  const label = onHeader ? MONTH_NAMES[selectedMonth.getMonth()] : formatMonthLabel(monthStart);
  const accessibleLabel = onHeader ? `${label} ${selectedMonth.getFullYear()}` : label;
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => selectedMonth.getFullYear());
  const rootRef = useRef(null);
  const anchorRef = useRef(null);

  useEffect(() => {
    setViewYear(parseLocalIsoDate(startOfMonth(monthStart)).getFullYear());
  }, [monthStart]);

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
      onClick={() => onChange(shiftMonth(monthStart, -1))}
    >
      <HeaderPrevArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftMonth(monthStart, -1))}>
      Previous
    </Button>
  );

  const next = onHeader ? (
    <HeaderNavButton
      type="button"
      aria-label="Next"
      onClick={() => onChange(shiftMonth(monthStart, 1))}
    >
      <HeaderNextArrow />
    </HeaderNavButton>
  ) : (
    <Button variant="ghost" compact onClick={() => onChange(shiftMonth(monthStart, 1))}>
      Next
    </Button>
  );

  const selectMonth = (monthIndex) => {
    onChange(localIsoDate(new Date(viewYear, monthIndex, 1)));
    setOpen(false);
  };

  return (
    <Controls ref={rootRef} $onHeader={onHeader}>
      {prev}
      <LabelAnchor ref={anchorRef}>
        <DateLabelButton
          type="button"
          $onHeader={onHeader}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Choose month, currently ${accessibleLabel}`}
          onClick={() => setOpen((current) => !current)}
        >
          {label}
        </DateLabelButton>
        <AnchoredPickerPopover
          anchorRef={anchorRef}
          open={open}
          role="dialog"
          aria-label="Choose a month"
          data-picker-popover="true"
        >
          <PickerToolbar>
            <PickerNavButton
              type="button"
              aria-label="Previous year"
              onClick={() => setViewYear((current) => current - 1)}
            >
              <HeaderPrevArrow />
            </PickerNavButton>
            <PickerToolbarLabel>{viewYear}</PickerToolbarLabel>
            <PickerNavButton
              type="button"
              aria-label="Next year"
              onClick={() => setViewYear((current) => current + 1)}
            >
              <HeaderNextArrow />
            </PickerNavButton>
          </PickerToolbar>
          <MonthGrid role="listbox" aria-label={`Months in ${viewYear}`}>
            {MONTH_NAMES.map((monthName, monthIndex) => {
              const selected =
                selectedMonth.getFullYear() === viewYear && selectedMonth.getMonth() === monthIndex;
              return (
                <MonthCellButton
                  key={monthName}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  aria-label={`${monthName.slice(0, 3)} ${viewYear}`}
                  $selected={selected}
                  onClick={() => selectMonth(monthIndex)}
                >
                  {monthName.slice(0, 3)}
                </MonthCellButton>
              );
            })}
          </MonthGrid>
        </AnchoredPickerPopover>
      </LabelAnchor>
      {next}
    </Controls>
  );
};

MonthPicker.propTypes = {
  monthStart: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(["page", "header"])
};

export default MonthPicker;
