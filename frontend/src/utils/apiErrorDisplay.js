/**
 * Clerk JWT `azp` rejection when the page origin is outside CLERK_AUTHORIZED_PARTIES
 * (typical for phone Wi-Fi / LAN Vite hosts). Suppress from Status banners; keep parties list as-is.
 */
const SUPPRESSED_STATUS_ERRORS = new Set(["Unauthorized party"]);

/** Message safe to show in Status $error; empty string when the banner should stay hidden. */
export function statusErrorMessage(error) {
  const message = typeof error === "string" ? error : error?.message;
  if (!message || typeof message !== "string") return "";
  const trimmed = message.trim();
  if (!trimmed) return "";
  if (SUPPRESSED_STATUS_ERRORS.has(trimmed)) return "";
  return trimmed;
}
