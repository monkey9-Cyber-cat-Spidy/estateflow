import { createContext, useContext, useEffect, useState } from "react";

// ─── Single gate constant — defined once, imported everywhere ────────────────
export const IS_DEV_MODE =
  import.meta.env.DEV === true && import.meta.env.VITE_DEV_MODE === "true";

const STORAGE_KEY = "__estateflow_dev_role";

export type DevRole = "guest" | "buyer" | "agent" | "admin";

const VALID_ROLES: DevRole[] = ["guest", "buyer", "agent", "admin"];

interface DevAuthContextValue {
  isDevMode: boolean;
  devRole: DevRole | null;
  setDevRole: (role: DevRole) => void;
}

const DevAuthContext = createContext<DevAuthContextValue>({
  isDevMode: false,
  devRole: null,
  setDevRole: () => {},
});

function getInitialRole(): DevRole {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && VALID_ROLES.includes(stored as DevRole)) {
      return stored as DevRole;
    }
  } catch {
    // localStorage unavailable (e.g. private mode)
  }
  return "buyer";
}

export function DevAuthProvider({ children }: { children: React.ReactNode }) {
  const [devRole, setDevRoleState] = useState<DevRole | null>(
    IS_DEV_MODE ? getInitialRole() : null,
  );

  const setDevRole = (role: DevRole) => {
    if (!IS_DEV_MODE) return;
    setDevRoleState(role);
    try {
      localStorage.setItem(STORAGE_KEY, role);
    } catch {
      // ignore
    }
  };

  // Sync across tabs
  useEffect(() => {
    if (!IS_DEV_MODE) return;
    const handler = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEY &&
        e.newValue &&
        VALID_ROLES.includes(e.newValue as DevRole)
      ) {
        setDevRoleState(e.newValue as DevRole);
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  return (
    <DevAuthContext.Provider
      value={{
        isDevMode: IS_DEV_MODE,
        devRole,
        setDevRole,
      }}
    >
      {children}
    </DevAuthContext.Provider>
  );
}

export function useDevAuth(): DevAuthContextValue {
  return useContext(DevAuthContext);
}
