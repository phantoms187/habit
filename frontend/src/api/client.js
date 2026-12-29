import { invalidateScheduleRangeCache } from "./scheduleRangeCache";

const API_BASE = import.meta.env.VITE_API_BASE || "/api/v1";

/** @type {() => Promise<string | null>} */
let authTokenGetter = async () => null;

/** Register Clerk (or other) session token provider for API Authorization headers. */
export function setAuthTokenGetter(getter) {
  authTokenGetter = typeof getter === "function" ? getter : async () => null;
}

const bumpScheduleRangeCache = () => {
  invalidateScheduleRangeCache();
};

async function request(path, options = {}) {
  const token = await authTokenGetter();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text?.trim()) {
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }
    return null;
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      response.ok
        ? "Server returned invalid JSON"
        : `Request failed (${response.status})`
    );
  }

  if (!response.ok) {
    const message = Array.isArray(data?.error) ? data.error.join(", ") : data?.error;
    const error = new Error(message || "Request failed");
    if (data?.reconnect) {
      error.reconnect = true;
    }
    if (data?.authorize_url) {
      error.authorize_url = data.authorize_url;
    }
    throw error;
  }

  return data;
}

export const fetchDay = (date) => request(`/days/${date}`);

export const createTodo = (date, todo) =>
  request("/todos", { method: "POST", body: JSON.stringify({ date, todo }) });

export const updateTodo = (id, todo) =>
  request(`/todos/${id}`, { method: "PATCH", body: JSON.stringify({ todo }) });

export const deleteTodo = (id) => request(`/todos/${id}`, { method: "DELETE" });

export const createScheduleItem = async (date, schedule_item) => {
  const data = await request("/schedule_items", {
    method: "POST",
    body: JSON.stringify({ date, schedule_item })
  });
  bumpScheduleRangeCache();
  return data;
};

export const updateScheduleItem = async (id, schedule_item) => {
  const data = await request(`/schedule_items/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ schedule_item })
  });
  bumpScheduleRangeCache();
  return data;
};

export const deleteScheduleItem = async (id) => {
  const data = await request(`/schedule_items/${id}`, { method: "DELETE" });
  bumpScheduleRangeCache();
  return data;
};

export const fetchReusableEvents = () => request("/reusable_events");

export const createReusableEvent = (reusable_event) =>
  request("/reusable_events", { method: "POST", body: JSON.stringify({ reusable_event }) });

export const updateReusableEvent = (id, reusable_event) =>
  request(`/reusable_events/${id}`, { method: "PATCH", body: JSON.stringify({ reusable_event }) });

export const deleteReusableEvent = (id) => request(`/reusable_events/${id}`, { method: "DELETE" });

export const fetchGoogleCalendarImport = () => request("/google_calendar/import");

export const decideGoogleCalendarImport = (accept) =>
  request("/google_calendar/import", {
    method: "POST",
    body: JSON.stringify({ accept: Boolean(accept) })
  });

export const fetchGoogleCalendarStatus = () => request("/google_calendar/status");

/** Pull Google Calendar for the current user; clears schedule range cache on success. */
export const pullGoogleCalendar = async () => {
  const data = await request("/google_calendar/sync", { method: "POST" });
  bumpScheduleRangeCache();
  return data;
};

export { invalidateScheduleRangeCache };

export const createNote = (date, note) =>
  request("/notes", { method: "POST", body: JSON.stringify({ date, note }) });

export const updateNote = (id, note) =>
  request(`/notes/${id}`, { method: "PATCH", body: JSON.stringify({ note }) });

export const deleteNote = (id) => request(`/notes/${id}`, { method: "DELETE" });

export const createFocusItem = (date, focus_item) =>
  request("/focus_items", { method: "POST", body: JSON.stringify({ date, focus_item }) });

export const deleteFocusItem = (id) => request(`/focus_items/${id}`, { method: "DELETE" });

export const fetchWeek = (weekStart) => request(`/weeks/${weekStart}`);

export const createWeekReviewItem = (week_start, week_review_item) =>
  request("/week_review_items", {
    method: "POST",
    body: JSON.stringify({ week_start, week_review_item })
  });

export const deleteWeekReviewItem = (id) =>
  request(`/week_review_items/${id}`, { method: "DELETE" });

export const fetchDaysUntilEntries = () => request("/days_until_entries");

export const fetchDaysUntilEntry = (id) => request(`/days_until_entries/${id}`);

export const createDaysUntilEntry = (days_until_entry) =>
  request("/days_until_entries", {
    method: "POST",
    body: JSON.stringify({ days_until_entry })
  });

export const updateDaysUntilEntry = (id, days_until_entry) =>
  request(`/days_until_entries/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ days_until_entry })
  });

export const deleteDaysUntilEntry = (id) =>
  request(`/days_until_entries/${id}`, { method: "DELETE" });

export const fetchDogs = () => request("/dogs");

export const fetchDog = (id) => request(`/dogs/${id}`);

export const createDog = (dog) =>
  request("/dogs", { method: "POST", body: JSON.stringify({ dog }) });

export const updateDog = (id, dog) =>
  request(`/dogs/${id}`, { method: "PATCH", body: JSON.stringify({ dog }) });

export const deleteDog = (id) => request(`/dogs/${id}`, { method: "DELETE" });

export const fetchTimesThisMonthEntries = (month) =>
  request(`/times_this_month_entries${month ? `?month=${encodeURIComponent(month)}` : ""}`);

export const fetchTimesThisMonthEntry = (id, month) =>
  request(
    `/times_this_month_entries/${id}${month ? `?month=${encodeURIComponent(month)}` : ""}`
  );

export const createTimesThisMonthEntry = (times_this_month_entry, month) =>
  request(`/times_this_month_entries${month ? `?month=${encodeURIComponent(month)}` : ""}`, {
    method: "POST",
    body: JSON.stringify({ times_this_month_entry })
  });

export const updateTimesThisMonthEntry = (id, times_this_month_entry, month) =>
  request(
    `/times_this_month_entries/${id}${month ? `?month=${encodeURIComponent(month)}` : ""}`,
    {
      method: "PATCH",
      body: JSON.stringify({ times_this_month_entry })
    }
  );

export const deleteTimesThisMonthEntry = (id) =>
  request(`/times_this_month_entries/${id}`, { method: "DELETE" });

export const fetchJournalEntries = (start, end) =>
  request(`/journal_entries?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);

export const createJournalEntry = (journal_entry) =>
  request("/journal_entries", {
    method: "POST",
    body: JSON.stringify({ journal_entry })
  });

export const updateJournalEntry = (id, journal_entry) =>
  request(`/journal_entries/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ journal_entry })
  });

export const fetchJournalNotes = (weekStart) =>
  request(`/journal_notes?week_start=${encodeURIComponent(weekStart)}`);

export const createJournalNote = (journal_note) =>
  request("/journal_notes", { method: "POST", body: JSON.stringify({ journal_note }) });

export const deleteJournalNote = (id) => request(`/journal_notes/${id}`, { method: "DELETE" });

export const fetchJournalMonthNotes = (monthStart) =>
  request(`/journal_month_notes?month_start=${encodeURIComponent(monthStart)}`);

export const createJournalMonthNote = (journal_month_note) =>
  request("/journal_month_notes", {
    method: "POST",
    body: JSON.stringify({ journal_month_note })
  });

export const deleteJournalMonthNote = (id) =>
  request(`/journal_month_notes/${id}`, { method: "DELETE" });
