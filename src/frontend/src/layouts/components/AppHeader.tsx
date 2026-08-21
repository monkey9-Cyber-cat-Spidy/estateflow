import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { MobileMenu } from "./MobileMenu";
import { UserMenu } from "./UserMenu";

const navLinks = [
  { label: "Buy", to: "/listings" as const, search: undefined },
  { label: "Rent", to: "/listings" as const, search: { type: "rent" } },
  { label: "Sell", to: "/sell" as const, search: undefined },
  { label: "Agents", to: "/agents" as const, search: undefined },
  { label: "Resources", to: "/tools" as const, search: undefined },
];

interface AppHeaderProps {
  mobileOpen: boolean;
  onMobileToggle: () => void;
  onMobileClose: () => void;
  isAuthenticated: boolean;
  initials: string;
  principalSnippet: string | null;
  login: () => void;
  logout: () => void;
  /** When true, header overlays the hero illustration and starts transparent.
   *  It transitions to opaque bg-card once the user scrolls past the hero. */
  overlayHero?: boolean;
}

export function AppHeader({
  mobileOpen,
  onMobileToggle,
  onMobileClose,
  isAuthenticated,
  initials,
  principalSnippet,
  login,
  logout,
  overlayHero = false,
}: AppHeaderProps) {
  const { location } = useRouterState();

  // Track scroll position to switch from transparent to opaque
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overlayHero) {
      setScrolled(false);
      return;
    }
    // The snap container scrolls — find it by class or fall back to window
    const container = document.querySelector(
      ".snap-container",
    ) as HTMLElement | null;
    const target = container ?? window;
    function handleScroll() {
      const y = container ? container.scrollTop : window.scrollY;
      setScrolled(y > 60);
    }
    target.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => target.removeEventListener("scroll", handleScroll);
  }, [overlayHero]);

  const isTransparent = overlayHero && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-16 transition-colors duration-200 ${
        isTransparent
          ? "bg-transparent border-transparent"
          : "bg-card border-b border-border"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        {/* Wordmark */}
        <Link
          to="/"
          className="flex items-center flex-shrink-0"
          data-ocid="header.logo.link"
        >
          <span
            className={`font-sans text-xl font-semibold tracking-tight transition-colors duration-200 ${
              isTransparent
                ? "text-foreground nav-text-shadow"
                : "text-foreground"
            }`}
          >
            EstateFlow
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => {
            const searchParams = new URLSearchParams(location.search);
            let isActive: boolean;
            if (link.label === "Buy") {
              isActive =
                location.pathname === "/listings" &&
                searchParams.get("type") !== "rent";
            } else if (link.label === "Rent") {
              isActive =
                location.pathname === "/listings" &&
                searchParams.get("type") === "rent";
            } else {
              isActive = location.pathname === link.to;
            }
            return (
              <Link
                key={link.label}
                to={link.to}
                search={link.search as never}
                className={`transition-colors duration-150 text-sm font-medium pb-0.5 border-b-2 ${
                  isTransparent
                    ? isActive
                      ? "text-foreground border-foreground nav-text-shadow"
                      : "text-foreground/70 hover:text-foreground border-transparent nav-text-shadow"
                    : isActive
                      ? "text-primary border-primary"
                      : "text-foreground/70 hover:text-primary border-transparent"
                }`}
                data-ocid={`header.nav.${link.label.toLowerCase()}.link`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop right side */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors duration-150 ${
                isTransparent
                  ? "text-foreground/70 hover:text-foreground nav-text-shadow"
                  : "hover:bg-muted text-muted-foreground hover:text-primary"
              }`}
              aria-label="Notifications"
              data-ocid="header.notifications.link"
            >
              <Bell className="h-4 w-4" />
            </Link>
          )}
          <UserMenu
            isAuthenticated={isAuthenticated}
            initials={initials}
            principalSnippet={principalSnippet}
            login={login}
            logout={logout}
            isTransparent={isTransparent}
          />
        </div>

        {/* Mobile right side — compact: account avatar (when signed in) + menu */}
        <div className="flex items-center gap-1 md:hidden">
          {isAuthenticated && (
            <UserMenu
              isAuthenticated={isAuthenticated}
              initials={initials}
              principalSnippet={principalSnippet}
              login={login}
              logout={logout}
              isTransparent={isTransparent}
            />
          )}
          <button
            type="button"
            onClick={onMobileToggle}
            className={`flex h-9 w-9 items-center justify-center transition-colors duration-150 ${
              isTransparent
                ? "text-foreground/80 hover:text-foreground nav-text-shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
            data-ocid="header.mobile_menu.toggle"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu — positioned inside header so it flows below it */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={onMobileClose}
        isAuthenticated={isAuthenticated}
        login={login}
        logout={logout}
      />
    </header>
  );
}
