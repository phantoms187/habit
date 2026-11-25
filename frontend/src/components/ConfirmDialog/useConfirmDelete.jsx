import { useCallback, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";

/**
 * Shared delete confirm: requestDelete(label, action) opens "Are you sure?".
 */
export const useConfirmDelete = () => {
  const [pending, setPending] = useState(null);

  const requestDelete = useCallback((label, action) => {
    setPending({
      label: label || "",
      action
    });
  }, []);

  const close = useCallback(() => setPending(null), []);

  const confirm = useCallback(() => {
    const run = pending?.action;
    setPending(null);
    run?.();
  }, [pending]);

  const dialog = (
    <ConfirmDialog
      open={Boolean(pending)}
      title="Are you sure?"
      message={
        pending?.label ? `Delete "${pending.label}"?` : "This can't be undone."
      }
      onConfirm={confirm}
      onCancel={close}
    />
  );

  return { requestDelete, dialog };
};

export default useConfirmDelete;
