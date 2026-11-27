import { useAuth } from "@clerk/react";
import { ClerkOfflineError } from "@clerk/react/errors";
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

    setAuthTokenGetter(async () => {
      try {
        return await getToken();
      } catch (error) {
        if (ClerkOfflineError.is?.(error) || error?.name === "ClerkOfflineError") {
          return null;
        }
        throw error;
      }
    });
    return () => setAuthTokenGetter(async () => null);
  }, [getToken, isSignedIn]);

  return null;
};

export default AuthTokenBridge;
