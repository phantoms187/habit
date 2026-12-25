export const CALENDAR_SYNCED_EVENT = "habit:calendar-synced";

export const notifyCalendarSynced = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CALENDAR_SYNCED_EVENT));
};

export const subscribeCalendarSynced = (handler) => {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  window.addEventListener(CALENDAR_SYNCED_EVENT, handler);
  return () => window.removeEventListener(CALENDAR_SYNCED_EVENT, handler);
};
