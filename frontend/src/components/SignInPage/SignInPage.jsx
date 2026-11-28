import { SignIn } from "@clerk/react";
import { Page, Welcome } from "../Landing/Landing.styles";
import { AuthPanel } from "./SignInPage.styles";

const SignInPage = () => (
  <Page>
    <Welcome>Sign in to Habit</Welcome>
    <AuthPanel>
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        forceRedirectUrl="/dashboard"
        fallbackRedirectUrl="/dashboard"
      />
    </AuthPanel>
  </Page>
);

export default SignInPage;
