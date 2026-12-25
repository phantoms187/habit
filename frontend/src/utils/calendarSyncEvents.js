export const CALENDAR_SYNCED_EVENT = "habit:calendar-synced";
export const GOOGLE_CALENDAR_SYNC_INTERVAL_MS = 5 * 60 * 1000;

export const notifyCalendarSynced = () => {
  window.dispatchEvent(new Event(CALENDAR_SYNCED_EVENT));
};
