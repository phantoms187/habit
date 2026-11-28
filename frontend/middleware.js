import { clerkFrontendApiProxy } from "@clerk/backend/proxy";

/**
 * Path C: proxy Clerk Frontend API through the app origin on *.vercel.app.
 * Matcher keeps this off the SPA catch-all rewrite in vercel.json.
 */
export const config = {
  matcher: ["/__clerk", "/__clerk/(.*)"],
};

export default function middleware(request) {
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
