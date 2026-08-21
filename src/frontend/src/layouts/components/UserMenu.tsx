import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface UserMenuProps {
  isAuthenticated: boolean;
  initials: string;
  principalSnippet: string | null;
  login: () => void;
  logout: () => void;
  /** When true the header is overlaying a hero and should use white text */
  isTransparent?: boolean;
}

export function UserMenu({
  isAuthenticated,
  initials,
  principalSnippet,
  login,
  logout,
  isTransparent = false,
}: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  if (!isAuthenticated) {
    return (
      <button
        type="button"
        onClick={login}
        className={`text-sm font-medium transition-colors duration-150 ${
          isTransparent
            ? "text-foreground hover:text-foreground/80"
            : "text-foreground/70 hover:text-primary"
        }`}
        data-ocid="header.signin.button"
      >
        Sign In
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full transition-colors duration-150 hover:bg-muted"
        aria-expanded={open}
        aria-haspopup="true"
        data-ocid="header.user_menu.toggle"
      >
        <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold flex-shrink-0">
          {initials}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 text-muted-foreground ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown — opacity fade, no slide */}
      <div
        className={`absolute right-0 top-full mt-2 w-52 bg-card border border-border rounded-xl shadow-lg overflow-hidden transition-opacity duration-150 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        data-ocid="header.user_menu.dropdown"
      >
        <div className="px-4 py-3 border-b border-border">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
            Signed in as
          </p>
          <p className="text-sm text-foreground font-medium mt-0.5 truncate">
            {principalSnippet}...
          </p>
        </div>
        <div className="py-1.5">
          <Link
            to="/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors duration-150"
            data-ocid="header.user_menu.dashboard.link"
          >
            <LayoutDashboard className="h-4 w-4 text-primary" />
            Dashboard
          </Link>
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors duration-150"
            data-ocid="header.user_menu.profile.link"
          >
            <User className="h-4 w-4 text-primary" />
            Profile
          </Link>
          <Link
            to="/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors duration-150"
            data-ocid="header.user_menu.settings.link"
          >
            <Settings className="h-4 w-4 text-primary" />
            Settings
          </Link>
          <div className="my-1.5 border-t border-border" />
          <button
            type="button"
            onClick={() => {
              logout();
              setOpen(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-destructive hover:bg-muted transition-colors duration-150"
            data-ocid="header.user_menu.signout.button"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
