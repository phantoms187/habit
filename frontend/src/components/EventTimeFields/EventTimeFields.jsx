import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  DURATION_ERROR,
  DURATION_PRESETS,
  effectiveEndTime,
  endTimeFromDuration,
  formatDuration,
  hasDuration,
  isInvalidDuration,
  parseDuration
} from "../../utils/eventDuration";
import { AllDayCheck } from "../DayAgenda/DayAgenda.styles";
import TimePicker from "../TimePicker/TimePicker";
import { Control, FieldLabel, PickerToggle, Root } from "../TimePicker/TimePicker.styles";
import { ClearButton, DurationInput, DurationRow, FieldRow, Fields, Hint, Preset, Presets } from "./EventTimeFields.styles";

/**
 * Start time, end time and an optional duration for event forms. While a
 * duration is entered it drives the end time, and the end field is disabled.
 */
const EventTimeFields = ({
  idPrefix,
  startLabel = "Event start time",
  endLabel = "Event end time",
  durationLabel = "Duration",
  start = "",
  end = "",
  duration = "",
  onChange,
  allDay = false,
  onAllDayChange
}) => {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const durationRef = useRef(null);
  const presetsRef = useRef(null);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const durationId = `${idPrefix}-duration`;
  const presetsId = `${idPrefix}-duration-presets`;
  const hintId = `${idPrefix}-duration-hint`;
  const driven = hasDuration(duration);
  const minutes = parseDuration(duration);
  const showHint = !allDay && !typing && isInvalidDuration(duration);

  useEffect(() => {
    if (allDay) {
      setOpen(false);
      setTyping(false);
    }
  }, [allDay]);

  useEffect(() => {
    if (!open) return undefined;
    // Close after the click lands, since collapsing the presets shifts the layout.
    const closeOnClickAway = (event) => {
      const inside = [durationRef.current, presetsRef.current].some((node) =>
        node?.contains(event.target)
      );
      if (!inside) setOpen(false);
    };
    document.addEventListener("click", closeOnClickAway, true);
    return () => document.removeEventListener("click", closeOnClickAway, true);
  }, [open]);

  const changeStart = (nextStart) => {
    onChange({
      start: nextStart,
      end: effectiveEndTime(nextStart, end, duration),
      duration
    });
  };

  // Typing only previews the end time; committing keeps it if duration is later cleared.
  const commitDuration = (value) => {
    const parsed = parseDuration(value);
    if (parsed == null) return;
    const next = formatDuration(parsed);
    onChange({ start, end: endTimeFromDuration(start, next) ?? end, duration: next });
  };

  const clearDuration = () => {
    onChange({ start, end, duration: "" });
    setOpen(false);
    inputRef.current?.focus();
  };

  const closeOnEscape = (event) => {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <Fields onKeyDown={closeOnEscape}>
      <FieldRow>
        <TimePicker
          id={`${idPrefix}-start`}
          label={startLabel}
          value={allDay ? "" : start}
          disabled={allDay}
          onChange={changeStart}
        />
        <TimePicker
          id={`${idPrefix}-end`}
          label={endLabel}
          value={allDay ? "" : effectiveEndTime(start, end, duration)}
          disabled={allDay || driven}
          onChange={(nextEnd) => onChange({ start, end: nextEnd, duration })}
        />
        <DurationRow $allDay={Boolean(onAllDayChange)}>
          <Root ref={durationRef}>
            <FieldLabel htmlFor={durationId}>{durationLabel}</FieldLabel>
            <Control $disabled={allDay}>
              <DurationInput
                ref={inputRef}
                id={durationId}
                value={allDay ? "" : duration}
                placeholder="30 min"
                aria-label={durationLabel}
                aria-invalid={showHint || undefined}
                aria-describedby={showHint ? hintId : undefined}
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                disabled={allDay}
                onFocus={(event) => {
                  setTyping(true);
                  event.target.select?.();
                }}
                onChange={(event) => {
                  onChange({ start, end, duration: event.target.value });
                  setOpen(false);
                }}
                onBlur={(event) => {
                  setTyping(false);
                  commitDuration(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.target.blur();
                  }
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setOpen(true);
                  }
                }}
              />
              {driven && !allDay ? (
                <ClearButton
                  type="button"
                  aria-label={`Clear ${durationLabel}`}
                  title="Clear duration"
                  // Keep focus in the input so a half-typed value is not committed.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={clearDuration}
                >
                  ×
                </ClearButton>
              ) : null}
              <PickerToggle
                ref={toggleRef}
                type="button"
                aria-expanded={open}
                aria-controls={open ? presetsId : undefined}
                aria-label={`Choose ${durationLabel}`}
                disabled={allDay}
                onClick={() => setOpen((current) => !current)}
              >
                ▾
              </PickerToggle>
            </Control>
          </Root>
          {onAllDayChange ? (
            <AllDayCheck>
              <input
                type="checkbox"
                checked={allDay}
                onChange={(event) => onAllDayChange(event.target.checked)}
              />
              all day
            </AllDayCheck>
          ) : null}
        </DurationRow>
      </FieldRow>
      {showHint ? <Hint id={hintId}>{DURATION_ERROR}</Hint> : null}
      {open && !allDay ? (
        <Presets ref={presetsRef} id={presetsId} role="group" aria-label={`${durationLabel} presets`}>
          {DURATION_PRESETS.map((preset) => (
            <Preset
              key={preset}
              type="button"
              $selected={minutes === preset}
              aria-pressed={minutes === preset}
              onClick={() => {
                commitDuration(String(preset));
                setOpen(false);
                toggleRef.current?.focus();
              }}
            >
              {formatDuration(preset)}
            </Preset>
          ))}
        </Presets>
      ) : null}
    </Fields>
  );
};

EventTimeFields.propTypes = {
  idPrefix: PropTypes.string.isRequired,
  startLabel: PropTypes.string,
  endLabel: PropTypes.string,
  durationLabel: PropTypes.string,
  start: PropTypes.string,
  end: PropTypes.string,
  duration: PropTypes.string,
  /** Receives the next { start, end, duration }. */
  onChange: PropTypes.func.isRequired,
  allDay: PropTypes.bool,
  /** Shows the all day checkbox when provided. */
  onAllDayChange: PropTypes.func
};

export default EventTimeFields;
