import { clerkFrontendApiProxy } from "@clerk/backend/proxy";

/**
 * Path C: proxy Clerk Frontend API through the app origin on *.vercel.app.
 * Matcher keeps this off the SPA catch-all rewrite in vercel.json.
 * The custom Habit domain uses clerk.habit.dwdavis187.dev directly; Path C on
 * that host currently returns Clerk host_invalid and must not own OAuth callbacks.
 */
export const config = {
  matcher: ["/__clerk", "/__clerk/(.*)"],
};

const CUSTOM_HABIT_HOST = "habit.dwdavis187.dev";

export default function middleware(request) {
  const host = (request.headers.get("host") || "").split(":")[0].trim().toLowerCase();
  if (host === CUSTOM_HABIT_HOST) {
    return new Response(
      JSON.stringify({
        error: "Clerk Path C proxy is not used on the custom Habit domain.",
      }),
      {
        status: 404,
        headers: { "content-type": "application/json" },
      }
    );
  }

  const publishableKey =
    process.env.CLERK_PUBLISHABLE_KEY?.trim() ||
    process.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();
  const secretKey = process.env.CLERK_SECRET_KEY?.trim();

  return clerkFrontendApiProxy(request, {
    proxyPath: "/__clerk",
    publishableKey,
    secretKey,
  });
}
