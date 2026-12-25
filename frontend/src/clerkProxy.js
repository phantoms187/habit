/** Production Habit host. Clerk Frontend API is clerk.habit.dwdavis187.dev. */
export const CUSTOM_HABIT_HOST = "habit.dwdavis187.dev";

/**
 * Path C (`/__clerk`) is only for *.vercel.app hosts whose Clerk FAPI TLS is unavailable.
 * On the custom Habit domain, ignore a configured proxy so Google/Clerk callbacks stay on
 * clerk.habit.dwdavis187.dev instead of an old Vercel `/__clerk/v1/oauth_callback`.
 */
export function resolveClerkProxyUrl(configuredProxyUrl, hostname = "") {
  const host = String(hostname || "")
    .split(":")[0]
    .trim()
    .toLowerCase();
  if (host === CUSTOM_HABIT_HOST) {
    return undefined;
  }

  const configured = configuredProxyUrl?.trim();
  return configured || undefined;
}
