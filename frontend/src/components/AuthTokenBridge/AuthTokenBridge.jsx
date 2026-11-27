import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { setAuthTokenGetter } from "../../api/client";

/** Wires Clerk session JWTs into the shared API client. */
const AuthTokenBridge = () => {
  const { getToken, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isSignedIn) {
      setAuthTokenGetter(async () => null);
      return undefined;
    }

    setAuthTokenGetter(async () => getToken());
    return () => setAuthTokenGetter(async () => null);
  }, [getToken, isSignedIn]);

  return null;
};

export default AuthTokenBridge;
