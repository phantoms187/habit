const API_BASE = import.meta.env.VITE_API_BASE || "/api/v1";

/** @type {() => Promise<string | null>} */
let authTokenGetter = async () => null;

/** Register Clerk (or other) session token provider for API Authorization headers. */
export function setAuthTokenGetter(getter) {
  authTokenGetter = typeof getter === "function" ? getter : async () => null;
}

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
    throw new Error(message || "Request failed");
  }

  return data;
}

export const fetchDay = (date) => request(`/days/${date}`);

export const updateDay = (date, day) =>
  request(`/days/${date}`, { method: "PATCH", body: JSON.stringify({ day }) });

export const createTodo = (date, todo) =>
  request("/todos", { method: "POST", body: JSON.stringify({ date, todo }) });

export const updateTodo = (id, todo) =>
  request(`/todos/${id}`, { method: "PATCH", body: JSON.stringify({ todo }) });

export const deleteTodo = (id) => request(`/todos/${id}`, { method: "DELETE" });

export const createScheduleItem = (date, schedule_item) =>
  request("/schedule_items", {
    method: "POST",
    body: JSON.stringify({ date, schedule_item })
  });

export const updateScheduleItem = (id, schedule_item) =>
  request(`/schedule_items/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ schedule_item })
  });

export const deleteScheduleItem = (id) =>
  request(`/schedule_items/${id}`, { method: "DELETE" });

export const createNote = (date, note) =>
  request("/notes", { method: "POST", body: JSON.stringify({ date, note }) });

export const updateNote = (id, note) =>
  request(`/notes/${id}`, { method: "PATCH", body: JSON.stringify({ note }) });

export const deleteNote = (id) => request(`/notes/${id}`, { method: "DELETE" });

export const createFocusItem = (date, focus_item) =>
  request("/focus_items", { method: "POST", body: JSON.stringify({ date, focus_item }) });

export const deleteFocusItem = (id) => request(`/focus_items/${id}`, { method: "DELETE" });
