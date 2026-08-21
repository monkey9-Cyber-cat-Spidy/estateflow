import { IS_DEV_MODE } from "@/context/DevAuthContext";
import type { Principal } from "@icp-sdk/core/principal";
import { useInternetIdentity } from "./useInternetIdentity";

export function useAuth() {
  const {
    identity,
    login,
    clear,
    isInitializing,
    isLoggingIn,
    isLoginSuccess,
  } = useInternetIdentity();

  const principal: Principal | null = identity ? identity.getPrincipal() : null;

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  // Dev mode: return synthetic authenticated identity
  if (IS_DEV_MODE) {
    return {
      isAuthenticated: true,
      isInitializing: false,
      isLoggingIn: false,
      isLoginSuccess: true,
      login,
      logout: clear,
      principal: {
        toText: () => "dev-principal-12345",
        toString: () => "dev-principal-12345",
        isAnonymous: () => false,
      } as unknown as Principal,
      identity,
    };
  }

  return {
    isAuthenticated,
    isInitializing,
    isLoggingIn,
    isLoginSuccess,
    login,
    logout: clear,
    principal,
    identity,
  };
}
