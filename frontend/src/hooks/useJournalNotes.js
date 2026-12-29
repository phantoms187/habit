import { useCallback, useEffect, useRef, useState } from "react";
import { statusErrorMessage } from "../utils/apiErrorDisplay";

/** Loads and edits journal notes for one period, ignoring responses for periods the user left. */
export const useJournalNotes = (period, { fetchNotes, createNote, deleteNote, periodKey }) => {
  const [notes, setNotes] = useState({ period: null, items: [] });
  const [error, setError] = useState("");
  const activePeriod = useRef(period);

  const load = useCallback(
    async (anchor) => {
      try {
        const rows = await fetchNotes(anchor);
        if (activePeriod.current === anchor) setNotes({ period: anchor, items: rows || [] });
      } catch (loadError) {
        if (activePeriod.current === anchor) setError(statusErrorMessage(loadError));
      }
    },
    [fetchNotes]
  );

  useEffect(() => {
    activePeriod.current = period;
    setError("");
    setNotes({ period: null, items: [] });
    load(period);
    return () => {
      activePeriod.current = null;
    };
  }, [period, load]);

  const loaded = notes.period === period;

  const run = async (action) => {
    if (!loaded) return;
    setError("");
    try {
      await action();
      await load(period);
    } catch (actionError) {
      if (activePeriod.current === period) setError(statusErrorMessage(actionError));
    }
  };

  return {
    key: `${periodKey}-${period}`,
    error,
    listProps: {
      notes: loaded ? notes.items : [],
      showAdd: loaded,
      empty: loaded ? undefined : "",
      onAdd: (note) => run(() => createNote({ [periodKey]: period, ...note })),
      onDelete: (note) => run(() => deleteNote(note.id))
    }
  };
};
