import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { PickerPopover } from "./DayPicker.styles";

const GAP_PX = 8;

/**
 * Renders the period picker in a body portal, fixed below the app header
 * (and below the anchor), with a z-index above page chrome so mobile never
 * clips or covers the dialog.
 */
const AnchoredPickerPopover = ({ anchorRef, open, children, ...popoverProps }) => {
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open) return undefined;

    const update = () => {
      const anchor = anchorRef?.current;
      if (!anchor) return;

      const anchorRect = anchor.getBoundingClientRect();
      const header = document.querySelector("header");
      const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
      const top = Math.max(anchorRect.bottom, headerBottom) + GAP_PX;
      const left = anchorRect.left + anchorRect.width / 2;
      setCoords({ top, left });
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorRef, open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <PickerPopover
      $portal
      style={{ top: coords.top, left: coords.left }}
      {...popoverProps}
    >
      {children}
    </PickerPopover>,
    document.body
  );
};

AnchoredPickerPopover.propTypes = {
  anchorRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
  open: PropTypes.bool,
  children: PropTypes.node
};

export default AnchoredPickerPopover;
