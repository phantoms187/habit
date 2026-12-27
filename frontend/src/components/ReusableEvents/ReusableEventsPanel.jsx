import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  createReusableEvent,
  deleteReusableEvent,
  fetchReusableEvents,
  updateReusableEvent
} from "../../api/client";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import ReusableEvents from "./ReusableEvents";

/** Loads and persists the signed-in user's reusable events. */
const ReusableEventsPanel = ({ dayLabel, onSchedule }) => {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("Loading reusable events...");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const payload = await fetchReusableEvents();
        if (active) setEvents(Array.isArray(payload) ? payload : []);
      } catch (loadError) {
        if (active) setError(statusErrorMessage(loadError));
      } finally {
        if (active) setStatus("");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const create = async (payload) => {
    const created = await createReusableEvent(payload);
    setError("");
    setEvents((current) => [...current, created]);
  };

  const update = async (id, payload) => {
    const updated = await updateReusableEvent(id, payload);
    setError("");
    setEvents((current) => current.map((event) => (event.id === id ? updated : event)));
  };

  const remove = async (event) => {
    setError("");
    try {
      await deleteReusableEvent(event.id);
      setEvents((current) => current.filter((entry) => entry.id !== event.id));
    } catch (deleteError) {
      setError(statusErrorMessage(deleteError));
    }
  };

  return (
    <ReusableEvents
      events={events}
      dayLabel={dayLabel}
      status={status}
      error={error}
      onCreate={create}
      onUpdate={update}
      onDelete={remove}
      onSchedule={onSchedule}
    />
  );
};

ReusableEventsPanel.propTypes = {
  dayLabel: PropTypes.string.isRequired,
  onSchedule: PropTypes.func.isRequired
};

export default ReusableEventsPanel;
