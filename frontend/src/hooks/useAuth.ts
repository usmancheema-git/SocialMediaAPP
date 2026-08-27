import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "@/context/auth-context";

/** Reads the current session. Throws if used outside `<AuthProvider>`. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth() must be used inside <AuthProvider>.");
  }

  return value;
}
