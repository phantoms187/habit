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
/* Dropdown quarters only — typed minutes (e.g. :11) stay allowed. */
const QUARTER_MINUTES = ["00", "15", "30", "45"];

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

/** Parse typed clock text like 7:11am, 7:11, 19:30 into HH:MM or null. */
export const parseClockInput = (raw) => {
  const text = String(raw || "").trim().toLowerCase().replace(/\s+/g, "");
  if (!text) return null;

  const withSuffix = /^(\d{1,2}):(\d{1,2})(am|pm)$/.exec(text);
  if (withSuffix) {
    let hour = Number(withSuffix[1]);
    const minute = Number(withSuffix[2]);
    const suffix = withSuffix[3];
    if (hour < 1 || hour > 12 || minute > 59) return null;
    const hour24 = suffix === "pm" ? (hour % 12) + 12 : hour % 12;
    return `${String(hour24).padStart(2, "0")}:${padMinute(minute)}`;
  }

  const twentyFour = /^(\d{1,2}):(\d{1,2})$/.exec(text);
  if (twentyFour) {
    const hour = Number(twentyFour[1]);
    const minute = Number(twentyFour[2]);
    if (hour > 23 || minute > 59) return null;
    return `${String(hour).padStart(2, "0")}:${padMinute(minute)}`;
  }

  return null;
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

const TimePicker = ({
  id,
  label,
  value = "",
  onChange,
  variant = "field",
  suffix = "",
  disabled = false
}) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const rootRef = useRef(null);
  const parts = value ? toParts(value) : { hour: 12, minute: "00", suffix: "am" };
  const display = value ? formatClock(value) : "";
  const inline = variant === "inline";
  const shown = editing ? draft : display;

  useEffect(() => {
    if (disabled) {
      setOpen(false);
      setEditing(false);
      setDraft("");
    }
  }, [disabled]);

  useEffect(() => {
    if (!open) return undefined;
    // Close on click rather than mousedown so an in-flow picker does not shift its target mid-press.
    const closeOnClickAway = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("click", closeOnClickAway, true);
    rootRef.current?.querySelector("[aria-selected='true']")?.scrollIntoView?.({ block: "nearest" });
    return () => document.removeEventListener("click", closeOnClickAway, true);
  }, [open]);

  const commitDraft = (raw) => {
    if (disabled) return;
    const parsed = parseClockInput(raw);
    if (parsed) onChange(parsed);
    setEditing(false);
    setDraft("");
  };

  const toggle = () => {
    if (disabled) return;
    setOpen((current) => !current);
  };

  const choose = (next) => {
    if (disabled) return;
    const merged = { ...parts, ...next };
    onChange(toValue(merged));
    setEditing(false);
    setDraft("");
  };

  const picker = open ? (
    <Picker role="listbox" aria-label={label} $inline={inline}>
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
        {QUARTER_MINUTES.map((minute) => (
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
    value: shown,
    placeholder: "8:45am",
    "aria-label": label,
    inputMode: "text",
    autoComplete: "off",
    spellCheck: false,
    disabled,
    onFocus: (event) => {
      if (disabled) return;
      setEditing(true);
      setDraft(display || "");
      event.target.select?.();
    },
    onClick: (event) => {
      event.stopPropagation();
    },
    onChange: (event) => {
      setEditing(true);
      setDraft(event.target.value);
      setOpen(false);
    },
    onBlur: () => {
      if (editing) commitDraft(draft);
    },
    onKeyDown: (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitDraft(event.target.value);
        event.target.blur();
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setEditing(false);
        setDraft("");
        setOpen(false);
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
      }
    }
  };

  return (
    <Root $inline={inline} ref={rootRef}>
      {inline ? (
        <InlineRow
          onClick={(event) => {
            if (event.target.closest("input")) return;
            setOpen(true);
          }}
        >
          <TimeFit>
            <TimeGhost aria-hidden="true">{shown || "8:45am"}</TimeGhost>
            <InlineInput {...inputProps} aria-expanded={open} />
          </TimeFit>
          {suffix ? <SuffixButton disabled={disabled}>{` - ${suffix}`}</SuffixButton> : null}
        </InlineRow>
      ) : (
        <>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Control $disabled={disabled}>
            <TimeInput id={id} {...inputProps} />
            <PickerToggle
              type="button"
              aria-expanded={open}
              aria-label={`Choose ${label}`}
              disabled={disabled}
              onClick={toggle}
            >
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
  suffix: PropTypes.string,
  disabled: PropTypes.bool
};

export default TimePicker;
