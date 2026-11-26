import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  AmCheck,
  Control,
  FieldLabel,
  InlineInput,
  InlineRow,
  TimeFit,
  TimeGhost,
  Picker,
  PickerColumn,
  PickerOption,
  PickerToggle,
  Root,
  SuffixButton,
  TimeInput
} from "./TimePicker.styles";

// Capture both hour and minute — toParts reads match[2] for minutes.
const VALID_TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
/* Quarters + :11 so wake 7:11 / bed 12:11 stay selectable (no auto-snap). */
const PICKER_MINUTES = ["00", "11", "15", "30", "45"];

const padMinute = (minute) => {
  const n = Number(minute);
  if (Number.isNaN(n)) return "00";
  return String(((n % 60) + 60) % 60).padStart(2, "0");
};

export const formatClock = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return value;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? "pm" : "am";
  const hour = hour24 % 12 || 12;
  return `${hour}:${padMinute(match[2])}${suffix}`;
};

const toParts = (value) => {
  const match = VALID_TIME.exec(value || "");
  const hour24 = match ? Number(match[1]) : 0;
  return {
    hour: hour24 % 12 || 12,
    minute: match ? padMinute(match[2]) : "00",
    suffix: hour24 >= 12 ? "pm" : "am"
  };
};

const toValue = ({ hour, minute = "00", suffix }) => {
  const hour24 = suffix === "pm" ? (hour % 12) + 12 : hour % 12;
  return `${String(hour24).padStart(2, "0")}:${padMinute(minute)}`;
};

const TimePicker = ({ id, label, value = "", onChange, variant = "field", suffix = "" }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const parts = value ? toParts(value) : { hour: 12, minute: "00", suffix: "am" };
  const display = value ? formatClock(value) : "";
  const inline = variant === "inline";
  const minuteOptions = PICKER_MINUTES.includes(parts.minute)
    ? PICKER_MINUTES
    : [...PICKER_MINUTES, parts.minute].sort((a, b) => Number(a) - Number(b));

  useEffect(() => {
    if (!open) return undefined;
    const closeOnClickAway = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnClickAway);
    rootRef.current?.querySelector("[aria-selected='true']")?.scrollIntoView?.({ block: "nearest" });
    return () => document.removeEventListener("mousedown", closeOnClickAway);
  }, [open]);

  const toggle = () => setOpen((current) => !current);
  const openPicker = () => setOpen(true);

  const choose = (next) => {
    const merged = { ...parts, ...next };
    onChange(toValue(merged));
  };

  const picker = open ? (
    <Picker role="listbox" aria-label={label}>
      <PickerColumn>
        {HOURS.map((hour) => (
          <PickerOption
            key={hour}
            type="button"
            $selected={hour === parts.hour}
            aria-selected={hour === parts.hour}
            onClick={() => choose({ hour })}
          >
            {hour}
          </PickerOption>
        ))}
      </PickerColumn>
      <PickerColumn>
        {minuteOptions.map((minute) => (
          <PickerOption
            key={minute}
            type="button"
            $selected={minute === parts.minute}
            aria-selected={minute === parts.minute}
            onClick={() => choose({ minute })}
          >
            {minute}
          </PickerOption>
        ))}
      </PickerColumn>
      <AmCheck>
        <input
          type="checkbox"
          checked={parts.suffix === "am"}
          aria-label="AM (unchecked is PM)"
          onChange={(event) => choose({ suffix: event.target.checked ? "am" : "pm" })}
          onClick={(event) => event.stopPropagation()}
        />
        AM
      </AmCheck>
    </Picker>
  ) : null;

  const inputProps = {
    value: display,
    placeholder: "8:45am",
    "aria-label": label,
    readOnly: true,
    inputMode: "none",
    onFocus: openPicker,
    onClick: openPicker,
    onChange: () => {},
    onKeyDown: (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPicker();
      }
      if (event.key === "Escape") setOpen(false);
    }
  };

  return (
    <Root $inline={inline} ref={rootRef}>
      {inline ? (
        <InlineRow onClick={openPicker}>
          <TimeFit>
            <TimeGhost aria-hidden="true">{display || "8:45am"}</TimeGhost>
            <InlineInput {...inputProps} aria-expanded={open} />
          </TimeFit>
          {suffix ? <SuffixButton>{` - ${suffix}`}</SuffixButton> : null}
        </InlineRow>
      ) : (
        <>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Control>
            <TimeInput id={id} {...inputProps} />
            <PickerToggle type="button" aria-expanded={open} aria-label={`Choose ${label}`} onClick={toggle}>
              ▾
            </PickerToggle>
          </Control>
        </>
      )}
      {picker}
    </Root>
  );
};

TimePicker.propTypes = {
  id: PropTypes.string,
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(["field", "inline"]),
  suffix: PropTypes.string
};

export default TimePicker;
