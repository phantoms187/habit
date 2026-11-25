import PropTypes from "prop-types";
import { createPortal } from "react-dom";
import { CHROME_SETS } from "../ScheduleList/chromeSets";
import {
  ChromeTrial,
  ChromeTrialButton,
  ChromeTrialLabel,
  ChromeTrialSpacer
} from "../ScheduleList/ScheduleList.styles";

const ChromeSetPicker = ({ chromeIndex, onChange }) => {
  const chromeSet = CHROME_SETS[chromeIndex];
  const cycle = (delta) => {
    onChange((chromeIndex + delta + CHROME_SETS.length) % CHROME_SETS.length);
  };

  const bar = (
    <>
      <ChromeTrial role="group" aria-label="Session chrome color sets">
        <ChromeTrialLabel>
          Color sets (session): {chromeSet.label}
        </ChromeTrialLabel>
        <ChromeTrialButton type="button" onClick={() => cycle(-1)} aria-label="Previous chrome set">
          ← Prev
        </ChromeTrialButton>
        <ChromeTrialButton type="button" onClick={() => cycle(1)} aria-label="Next chrome set">
          Next →
        </ChromeTrialButton>
        {CHROME_SETS.map((set, index) => (
          <ChromeTrialButton
            key={set.id}
            type="button"
            $active={index === chromeIndex}
            aria-pressed={index === chromeIndex}
            onClick={() => onChange(index)}
            title={set.label}
          >
            {index + 1}
          </ChromeTrialButton>
        ))}
        <ChromeTrialButton
          type="button"
          $active
          onClick={() => onChange(chromeIndex)}
          aria-label={`Apply chrome set ${chromeIndex + 1}`}
        >
          Apply
        </ChromeTrialButton>
      </ChromeTrial>
      <ChromeTrialSpacer aria-hidden="true" />
    </>
  );

  if (typeof document === "undefined") return bar;
  return createPortal(bar, document.body);
};

ChromeSetPicker.propTypes = {
  chromeIndex: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired
};

export default ChromeSetPicker;
