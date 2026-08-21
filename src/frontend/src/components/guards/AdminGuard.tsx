import { IS_DEV_MODE, useDevAuth } from "@/context/DevAuthContext";
import { useActor } from "@/hooks/useActor";
import { Outlet, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export default function AdminGuard() {
  const { actor, isFetching } = useActor();
  const { devRole } = useDevAuth();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Dev-only shortcut: IS_DEV_MODE is false in production builds — this branch
    // is unreachable in production regardless of any runtime state.
    if (IS_DEV_MODE && devRole === "admin") {
      setIsAdmin(true);
      setChecking(false);
      return;
    }

    if (isFetching) return;
    if (!actor) {
      setChecking(false);
      setIsAdmin(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const result = await actor.isCallerAdmin();
        if (!cancelled) {
          setIsAdmin(result);
          setChecking(false);
        }
      } catch {
        if (!cancelled) {
          setIsAdmin(false);
          setChecking(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [actor, isFetching, devRole]);

  if (checking || isFetching) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Checking access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    throw redirect({ to: "/" });
  }

  return <Outlet />;
}
