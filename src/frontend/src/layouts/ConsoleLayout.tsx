import RailNotifications from "@/components/console/RailNotifications";
import SetupWizard from "@/components/console/SetupWizard";
import {
  AppSidebar,
  type AppSidebarNavItem,
} from "@/components/kit/AppSidebar";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { IS_DEV_MODE, useDevAuth } from "@/context/DevAuthContext";
import { useAuth } from "@/hooks/useAuth";
import {
  useAgencyConfig,
  useAgentInquiries,
  useConsoleProfile,
  useSetAgencyConfig,
} from "@/hooks/useConsoleData";
import type { AgencyConfig } from "@/lib/agency";
import { setAppCurrency } from "@/lib/format";
import { Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart2,
  Building2,
  CalendarDays,
  HandCoins,
  Home,
  LayoutDashboard,
  Menu,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

// Listing prices are stored in major units; USD is the pre-setup default and
// the agency's configured currency takes over once the config loads.
setAppCurrency("USD");

const THEME_KEY = "ef-console-theme";
const COLLAPSE_KEY = "ef-console-collapsed";

/**
 * ConsoleLayout — the agent-console shell per the locked wayfinding board:
 * rail (brand · nav with counts · notifications · account footer) + content,
 * NO global header. Wraps agent routes only; user/admin routes keep
 * DashboardLayout. Dark mode is console-scoped: the `dark` class is removed
 * on unmount so the buyer storefront always renders light.
 */
export default function ConsoleLayout() {
  const { location } = useRouterState();
  const path = location.pathname;
  const navigate = useNavigate();
  const { principal, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSE_KEY) === "1",
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dark, setDark] = useState(
    () => localStorage.getItem(THEME_KEY) === "dark",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);
  // Console-scoped: never leak dark mode to the storefront.
  useEffect(() => () => document.documentElement.classList.remove("dark"), []);

  // Both via the shared console hooks, so the rail badge shares a cache with
  // the pages that mark inquiries read (it previously used its own keys and
  // went stale on every mark-read elsewhere).
  const { data: profile } = useConsoleProfile();
  const { data: inquiries = [] } = useAgentInquiries();
  const unreadInquiries = inquiries.filter((i) => !i.isRead).length;

  // ── Agency config (setup-ease): currency + first-run wizard ──────────────
  const { isDevMode, devRole } = useDevAuth();
  const configQuery = useAgencyConfig();
  const setConfig = useSetAgencyConfig();
  const agencyConfig = configQuery.data ?? null;

  useEffect(() => {
    setAppCurrency(agencyConfig?.currency ?? "USD");
  }, [agencyConfig?.currency]);

  // Only an admin can answer setup; agents get the console with defaults.
  const devAdmin = IS_DEV_MODE && isDevMode && devRole === "admin";
  const roleStr = profile
    ? typeof profile.role === "string"
      ? profile.role
      : Object.keys(profile.role as unknown as Record<string, null>)[0]
    : undefined;
  const showWizard =
    (devAdmin || roleStr === "admin") &&
    configQuery.isSuccess &&
    configQuery.data === null;

  const submitSetup = (config: AgencyConfig) => setConfig.mutate(config);

  // Board nav (labels are the board's): Dashboard · Listings · Deals ·
  // Viewings · Clients · Insights. Settings joins at Wave 7; "New listing"
  // is a page CTA, not a rail item.
  const items: AppSidebarNavItem[] = [
    { key: "/agent", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    {
      key: "/agent/listings",
      label: "Listings",
      icon: <Building2 size={18} />,
    },
    { key: "/agent/offers", label: "Deals", icon: <HandCoins size={18} /> },
    {
      key: "/agent/showings",
      label: "Viewings",
      icon: <CalendarDays size={18} />,
    },
    {
      key: "/agent/inquiries",
      label: "Clients",
      icon: <Users size={18} />,
      badge: unreadInquiries || undefined,
    },
    { key: "/agent/cma", label: "Insights", icon: <BarChart2 size={18} /> },
  ];

  const activeKey =
    path === "/agent"
      ? "/agent"
      : (items.find((it) => it.key !== "/agent" && path.startsWith(it.key))
          ?.key ?? "/agent");

  const shortPrincipal = principal
    ? `${principal.toString().slice(0, 5)}…${principal.toString().slice(-3)}`
    : undefined;

  const toolbarOffset = IS_DEV_MODE ? 36 : 0;

  // Unconfigured instance + admin at the door: setup runs BEFORE the console
  // opens, so there is no "don't know" state to design around.
  if (showWizard) {
    return (
      <div
        className="min-h-screen overflow-y-auto bg-background"
        style={{ paddingTop: toolbarOffset }}
      >
        <SetupWizard
          onSubmit={submitSetup}
          busy={setConfig.isPending}
          error={setConfig.isError ? "Couldn't save — try again." : null}
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen" style={{ paddingTop: toolbarOffset }}>
      {/* `contents` keeps the rail transparent to the flex layout; print:hidden
          drops it from printed output (CMA export) without the kit needing a
          className prop it doesn't have. */}
      <div className="contents print:hidden">
        <AppSidebar
          brand={{ name: "EstateFlow", icon: <Building2 size={18} /> }}
          items={items}
          activeKey={activeKey}
          onSelect={(key) => navigate({ to: key })}
          collapsed={collapsed}
          onToggleCollapsed={() =>
            setCollapsed((c) => {
              localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
              return !c;
            })
          }
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          account={{
            name: profile?.name || "Agent",
            secondary: shortPrincipal,
            onProfile: () => navigate({ to: "/profile" }),
            onSignOut: logout,
            menuExtra: (
              <DropdownMenuItem onSelect={() => navigate({ to: "/" })}>
                <Home size={16} className="text-muted-foreground" />
                Back to site
              </DropdownMenuItem>
            ),
          }}
          theme={{ dark, onToggle: () => setDark((d) => !d) }}
        >
          <div className="mt-4 border-t border-border pt-2">
            <RailNotifications collapsed={collapsed} />
          </div>
        </AppSidebar>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile-only slim top bar — the drawer trigger (AppSidebar has no
            built-in opener). Desktop has no header at all (board spec). */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4 md:hidden print:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Menu size={18} />
          </button>
          <span className="font-display font-semibold">EstateFlow</span>
        </div>

        <main className="min-w-0 flex-1 overflow-y-auto bg-background">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
