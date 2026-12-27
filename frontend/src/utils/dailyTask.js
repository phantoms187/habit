/** Schedule items shown on weekly and monthly calendars; daily tasks stay on the daily view. */
export const calendarEvents = (items) => (items || []).filter((item) => !item.daily_task);
