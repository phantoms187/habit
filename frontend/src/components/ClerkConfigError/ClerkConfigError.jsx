import { Lead, Page, Welcome } from "../Landing/Landing.styles";

/** Shown when VITE_CLERK_PUBLISHABLE_KEY is missing so a soft reload stays usable. */
const ClerkConfigError = () => (
  <Page>
    <Welcome>Clerk is not configured</Welcome>
    <Lead>
      Set <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>frontend/.env.local</code> (local) or
      Vercel env, then restart Vite / redeploy. See the Habit Clerk setup doc for dashboard steps.
    </Lead>
  </Page>
);

export default ClerkConfigError;
