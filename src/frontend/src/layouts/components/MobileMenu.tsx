import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, LogOut } from "lucide-react";
import { useEffect } from "react";

const navLinks = [
  { label: "Buy", to: "/listings" as const, search: undefined },
  { label: "Rent", to: "/listings" as const, search: { type: "rent" } },
  { label: "Sell", to: "/sell" as const, search: undefined },
  { label: "Agents", to: "/agents" as const, search: undefined },
  { label: "Resources", to: "/tools" as const, search: undefined },
];

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

export function MobileMenu({
  isOpen,
  onClose,
  isAuthenticated,
  login,
  logout,
}: MobileMenuProps) {
  const { location } = useRouterState();

  // Close on route change
  // biome-ignore lint/correctness/useExhaustiveDependencies: close on route change
  useEffect(() => {
    onClose();
  }, [location.pathname]);

  const linkColor = "text-muted-foreground hover:text-primary";
  const signInClass =
    "w-full mt-2 border border-border text-foreground hover:border-primary hover:text-primary rounded-md px-4 py-2 text-sm font-medium transition-colors";

  return (
    <div
      className={`md:hidden absolute left-0 right-0 bg-card border-b border-border overflow-hidden overflow-y-auto transition-all duration-200 ease-out ${
        isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
      }`}
      data-ocid="header.mobile_menu.panel"
    >
      <nav
        className="px-5 pt-4 pb-5 flex flex-col gap-1"
        aria-label="Mobile navigation"
      >
        {navLinks.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            search={link.search as never}
            onClick={onClose}
            className={`${linkColor} py-3 text-sm font-medium transition-colors duration-150 border-b border-border last:border-0`}
            data-ocid={`header.mobile_nav.${link.label.toLowerCase()}.link`}
          >
            {link.label}
          </Link>
        ))}
        <div className="pt-3">
          {isAuthenticated ? (
            <div className="flex flex-col gap-2">
              <Link
                to="/dashboard"
                onClick={onClose}
                className="flex items-center gap-2 text-sm text-foreground hover:text-primary py-2 transition-colors duration-150"
                data-ocid="header.mobile_nav.dashboard.link"
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="flex items-center gap-2 text-sm text-destructive py-2 transition-colors duration-150 text-left"
                data-ocid="header.mobile_nav.signout.button"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                login();
                onClose();
              }}
              className={signInClass}
              data-ocid="header.mobile_nav.signin.button"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
