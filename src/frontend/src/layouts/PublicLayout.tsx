import { IS_DEV_MODE } from "@/context/DevAuthContext";
import { useAuth } from "@/hooks/useAuth";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { AppFooter } from "./components/AppFooter";
import { AppHeader } from "./components/AppHeader";
import { MobileTabBar } from "./components/MobileTabBar";

export default function PublicLayout() {
  const { isAuthenticated, login, logout, principal } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { location } = useRouterState();
  const isHome = location.pathname === "/";

  const initials = principal
    ? principal.toString().slice(0, 2).toUpperCase()
    : "U";

  const principalSnippet = principal ? principal.toString().slice(0, 12) : null;

  const toolbarOffset = IS_DEV_MODE ? 36 : 0;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header: absolute over hero on home page so it overlays the illustration;
          fixed with marginTop offset on all other pages */}
      <AppHeader
        mobileOpen={mobileOpen}
        onMobileToggle={() => setMobileOpen((v) => !v)}
        onMobileClose={() => setMobileOpen(false)}
        isAuthenticated={isAuthenticated}
        initials={initials}
        principalSnippet={principalSnippet}
        login={login}
        logout={logout}
        overlayHero={isHome}
      />

      {isHome ? (
        // Snap container — full viewport height so the hero fills edge-to-edge.
        // The header overlaps the first section (hero) transparently.
        // overflow-y-scroll (not auto) is required for mandatory snap in Safari.
        <main
          className="snap-container"
          style={{
            height: `calc(100dvh - ${toolbarOffset}px)`,
            marginTop: `${toolbarOffset}px`,
            // Account for dev toolbar when computing scroll-padding
            scrollPaddingTop: `${64 + toolbarOffset}px`,
          }}
        >
          <Outlet />
        </main>
      ) : (
        <main
          className="flex-1"
          style={{ paddingTop: `${64 + toolbarOffset}px` }}
        >
          <Outlet />
        </main>
      )}

      <AppFooter isHomePage={isHome} />

      {/* Mobile storefront bottom nav (canon: mobile is its own surface). Hidden
          on the full-screen snap home and on desktop. Spacer keeps the footer
          clear of the fixed bar. */}
      {!isHome && (
        <>
          <MobileTabBar />
          <div className="h-14 md:hidden" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
