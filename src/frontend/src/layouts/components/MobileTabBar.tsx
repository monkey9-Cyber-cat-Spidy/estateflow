import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, Heart, Search, User } from "lucide-react";

// Storefront mobile bottom tab bar (canon: mobile is its own surface). Shown only
// below md; the desktop storefront keeps its top nav. One navy accent on the
// active tab; everything else muted.
const TABS = [
  {
    label: "Search",
    to: "/listings",
    icon: Search,
    match: (p: string) => p === "/" || p.startsWith("/listings"),
  },
  {
    label: "Saved",
    to: "/favorites",
    icon: Heart,
    match: (p: string) => p.startsWith("/favorites") || p.startsWith("/saved"),
  },
  {
    label: "Tours",
    to: "/dashboard",
    icon: CalendarDays,
    match: (p: string) => p.startsWith("/dashboard"),
  },
  {
    label: "Account",
    to: "/profile",
    icon: User,
    match: (p: string) =>
      p.startsWith("/profile") ||
      p.startsWith("/settings") ||
      p.startsWith("/sign"),
  },
] as const;

export function MobileTabBar() {
  const { location } = useRouterState();
  const path = location.pathname;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex border-border border-t bg-card md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {TABS.map((t) => {
        const active = t.match(path);
        const Icon = t.icon;
        return (
          <Link
            key={t.label}
            to={t.to}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
              active ? "text-primary" : "text-muted-foreground"
            }`}
            data-ocid={`mobile.tab.${t.label.toLowerCase()}`}
          >
            <Icon className="h-5 w-5" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
