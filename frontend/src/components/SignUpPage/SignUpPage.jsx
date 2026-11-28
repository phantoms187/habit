import { SignUp } from "@clerk/react";
import { Page, Welcome } from "../Landing/Landing.styles";
import { AuthPanel } from "../SignInPage/SignInPage.styles";

const SignUpPage = () => (
  <Page>
    <Welcome>Create a Habit account</Welcome>
    <AuthPanel>
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        forceRedirectUrl="/dashboard"
        fallbackRedirectUrl="/dashboard"
      />
    </AuthPanel>
  </Page>
);

export default SignUpPage;
