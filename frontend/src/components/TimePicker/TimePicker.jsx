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
const MINUTES = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));
const QUARTER_MINUTES = ["00", "15", "30", "45"];

const snapQuarterMinute = (minute) => {
  const n = Number(minute);
  if (Number.isNaN(n)) return "00";
  const snapped = ((Math.round(n / 15) * 15) % 60 + 60) % 60;
  return String(snapped).padStart(2, "0");
};

export const formatClock = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return value;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? "pm" : "am";
  const hour = hour24 % 12 || 12;
  return `${hour}:${match[2]}${suffix}`;
};

const toParts = (value) => {
  const match = VALID_TIME.exec(value || "");
  const hour24 = match ? Number(match[1]) : 0;
  return {
    hour: hour24 % 12 || 12,
    minute: match ? match[2] : "00",
    suffix: hour24 >= 12 ? "pm" : "am"
  };
};

const toValue = ({ hour, minute = "00", suffix }) => {
  const hour24 = suffix === "pm" ? (hour % 12) + 12 : hour % 12;
  const mins = String(minute ?? "00").padStart(2, "0");
  return `${String(hour24).padStart(2, "0")}:${mins}`;
};

const periodSuffix = (text) => (text.match(/[ap]m?/i) || [""])[0].toLowerCase();

const timeParts = (digits, hasPeriod) => {
  if (!digits) return ["", ""];
  if (digits.length >= 4) return [digits.slice(0, 2), digits.slice(2, 4)];
  if (digits.length === 3) {
    const head = Number(digits.slice(0, 2));
    if (!hasPeriod && head <= 23 && digits[0] <= "1") return [digits.slice(0, 2), digits.slice(2)];
    return [digits.slice(0, 1), digits.slice(1)];
  }
  if (digits.length === 2 && digits[0] >= "2") return [digits.slice(0, 1), digits.slice(1)];
  return [digits, ""];
};

export const formatTypedTime = (raw) => {
  const text = String(raw ?? "");
  const suffix = periodSuffix(text);
  const colon = text.indexOf(":");
  if (colon !== -1) {
    const hour = text.slice(0, colon).replace(/\D/g, "").slice(0, 2);
    const minuteDigits = text.slice(colon + 1).replace(/\D/g, "");
    if (hour.length === 1 && minuteDigits.length >= 3) {
      const digits = `${hour}${minuteDigits}`.slice(0, 4);
      return `${digits.slice(0, 2)}:${digits.slice(2)}${suffix}`;
    }
    if (!hour && !minuteDigits) return "";
    return `${hour}:${minuteDigits.slice(0, 2)}${suffix}`;
  }
  const digits = text.replace(/\D/g, "").slice(0, 4);
  if (!digits) return "";
  const [hour, minute] = timeParts(digits, Boolean(suffix));
  return `${hour}${minute ? `:${minute}` : ""}${suffix}`;
};

export const parseTime = (raw) => {
  const text = String(raw || "").trim().toLowerCase();
  const suffix = periodSuffix(text);
  const colon = text.indexOf(":");
  let hourDigits = "";
  let minuteDigits = "";
  if (colon !== -1) {
    hourDigits = text.slice(0, colon).replace(/\D/g, "").slice(0, 2);
    minuteDigits = text.slice(colon + 1).replace(/\D/g, "").slice(0, 2);
  } else {
    const digits = text.replace(/\D/g, "").slice(0, 4);
    [hourDigits, minuteDigits] = timeParts(digits, Boolean(suffix));
  }
  if (!hourDigits) return null;
  if (!minuteDigits) minuteDigits = "00";
  if (minuteDigits.length === 1) minuteDigits = minuteDigits.padStart(2, "0");
  const minute = Number(minuteDigits);
  if (minute > 59) return null;
  let hour = Number(hourDigits);
  if (suffix) {
    if (hour < 1 || hour > 12) return null;
    if (suffix.startsWith("p") && hour !== 12) hour += 12;
    if (suffix.startsWith("a") && hour === 12) hour = 0;
  } else if (hour > 23) {
    return null;
  }
  return `${String(hour).padStart(2, "0")}:${minuteDigits}`;
};

const TimePicker = ({
  id,
  label,
  value = "",
  onChange,
  variant = "field",
  suffix = "",
  quarterHour = false
}) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ? formatClock(value) : "");
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const parts = toParts(value);
  const minuteChoices = quarterHour ? QUARTER_MINUTES : MINUTES;
  const selectedMinute = quarterHour ? snapQuarterMinute(parts.minute) : parts.minute;
  const inline = variant === "inline";

  useEffect(() => {
    if (inputRef.current && document.activeElement === inputRef.current) return;
    setDraft(value ? formatClock(value) : "");
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnClickAway = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnClickAway);
    rootRef.current?.querySelector("[aria-selected='true']")?.scrollIntoView({ block: "nearest" });
    return () => document.removeEventListener("mousedown", closeOnClickAway);
  }, [open]);

  const toggle = () => setOpen((current) => !current);
  const choose = (next) => {
    const merged = { ...parts, minute: selectedMinute, ...next };
    if (quarterHour && next.minute == null) merged.minute = selectedMinute;
    onChange(toValue(merged));
  };

  const commit = () => {
    if (!draft.trim()) {
      setDraft(value ? formatClock(value) : "");
      return;
    }
    let parsed = parseTime(draft);
    if (!parsed) {
      setDraft(value ? formatClock(value) : "");
      return;
    }
    if (quarterHour) {
      const snapped = toParts(parsed);
      parsed = toValue({ ...snapped, minute: snapQuarterMinute(snapped.minute) });
    }
    if (parsed !== value) onChange(parsed);
    else setDraft(formatClock(parsed));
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
        {minuteChoices.map((minute) => (
          <PickerOption
            key={minute}
            type="button"
            $selected={minute === selectedMinute}
            aria-selected={minute === selectedMinute}
            onClick={() => choose({ minute })}
          >
            {minute}
          </PickerOption>
        ))}
      </PickerColumn>
      {quarterHour ? (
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
      ) : (
        <PickerColumn>
          {["am", "pm"].map((period) => (
            <PickerOption
              key={period}
              type="button"
              $selected={period === parts.suffix}
              aria-selected={period === parts.suffix}
              onClick={() => choose({ suffix: period })}
            >
              {period}
            </PickerOption>
          ))}
        </PickerColumn>
      )}
    </Picker>
  ) : null;

  const inputProps = {
    ref: inputRef,
    value: draft,
    placeholder: "8:45am",
    "aria-label": label,
    onChange: (event) => setDraft(formatTypedTime(event.target.value)),
    onBlur: commit,
    onKeyDown: (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commit();
      }
    }
  };

  return (
    <Root $inline={inline} ref={rootRef}>
      {inline ? (
        <InlineRow onClick={() => setOpen(true)}>
          <TimeFit>
            <TimeGhost aria-hidden="true">{draft || "8:45am"}</TimeGhost>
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
  suffix: PropTypes.string,
  quarterHour: PropTypes.bool
};

export default TimePicker;
