import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import {
  Actions,
  Backdrop,
  CancelButton,
  ConfirmButton,
  Dialog,
  Message,
  Title
} from "./ConfirmDialog.styles";

const ConfirmDialog = ({ open, title = "Are you sure?", message, onConfirm, onCancel }) => {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    confirmRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  // Portal to body so translucent or stacked ancestors cannot cover the dialog.
  return createPortal(
    <Backdrop role="presentation" onClick={onCancel}>
      <Dialog
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby={message ? "confirm-dialog-message" : undefined}
        onClick={(event) => event.stopPropagation()}
      >
        <Title id="confirm-dialog-title">{title}</Title>
        {message ? <Message id="confirm-dialog-message">{message}</Message> : null}
        <Actions>
          <CancelButton type="button" onClick={onCancel}>
            Cancel
          </CancelButton>
          <ConfirmButton ref={confirmRef} type="button" onClick={onConfirm}>
            Delete
          </ConfirmButton>
        </Actions>
      </Dialog>
    </Backdrop>,
    document.body
  );
};

ConfirmDialog.propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  message: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired
};

export default ConfirmDialog;
