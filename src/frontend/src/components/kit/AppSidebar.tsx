// AppSidebar — the ecosystem-canonical sidebar (structure + behaviour), shared and
// drift-locked across apps. It is PURELY STRUCTURAL: every colour comes from semantic
// tokens (bg-card / bg-primary / text-foreground / …) each app already defines, so the
// same component themes itself per app — no per-OS variants.
//
// Content is injected, never hardcoded:
//   - brand   : the logo tile + app name
//   - items   : the nav rows (each app supplies its own)
//   - account : the footer identity + menu actions (optional)
//   - theme   : optional light/dark toggle (app owns persistence)
//   - children: extra nav sections (saved views, tags, …) rendered below the items
//
// Behaviour locked by owner review (see design-system/DESIGN-PREFERENCES.md → Sidebar):
//   - expanded w-60 / collapsed icon-rail md:w-16 (md+); mobile = full-width drawer
//   - NO vertical OR horizontal icon movement on collapse/expand: fixed-height rows
//     (h-9), one-line text, and icons PINNED on the rail centerline (never re-centered)
//   - inset footer divider; whole account card is the menu trigger (no ⋯, no chevron)
//   - desktop collapse is instant (md:transition-none); only the mobile drawer slides
//
// Vendored from design-system/core (Sovern Docs canonical). Keep in sync with the source.
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Moon,
  Settings,
  Sun,
  UserCircle,
} from "lucide-react";
import type { ReactNode } from "react";

// Radix closes the menu on select; opening a Dialog in the SAME tick conflicts with the
// menu's dismiss teardown and the dialog never appears. Defer one tick.
function afterMenu(fn: () => void) {
  setTimeout(fn, 0);
}

export type AppSidebarNavItem = {
  key: string;
  label: string;
  icon: ReactNode;
  // Optional count/label badge (e.g. pending requests). Hidden on the collapsed rail.
  badge?: number | string;
};

export type AppSidebarProps = {
  brand: { name: string; icon: ReactNode };
  items: AppSidebarNavItem[];
  activeKey: string;
  onSelect: (key: string) => void;

  // Collapse state is owned by the parent (so an editor/content overlay can match the
  // sidebar width). Collapse is md+ only.
  collapsed: boolean;
  onToggleCollapsed: () => void;

  // Mobile drawer.
  open?: boolean;
  onClose?: () => void;

  // Footer identity + menu. Omit `account` entirely for apps with no auth.
  account?: {
    name: string;
    secondary?: string;
    onProfile?: () => void;
    onSignOut?: () => void;
    // Extra dropdown items rendered above Sign out.
    menuExtra?: ReactNode;
  };

  // Optional footer action icons. Each renders only if provided.
  theme?: { dark: boolean; onToggle: () => void };
  onSettings?: () => void;

  // Extra nav sections (saved views, tags, …) rendered below the items, inside the
  // scroll area. The app is responsible for hiding them when collapsed if desired.
  children?: ReactNode;

  // Optional content rendered ABOVE the brand header (e.g. a business switcher).
  topSlot?: ReactNode;

  // Optional content rendered directly UNDER the brand header, above the nav
  // (e.g. an "Ask Ventra" / command-palette trigger).
  headerAction?: ReactNode;
};

export function AppSidebar({
  brand,
  items,
  activeKey,
  onSelect,
  collapsed,
  onToggleCollapsed,
  open = false,
  onClose,
  account,
  theme,
  onSettings,
  children,
  topSlot,
  headerAction,
}: AppSidebarProps) {
  const choose = (key: string) => {
    onSelect(key);
    onClose?.();
  };

  // Hide labels on md+ when collapsed (still shown in the mobile drawer).
  const labelCls = collapsed ? "md:hidden" : "";

  const initial = (account?.name || "?").trim().slice(0, 1).toUpperCase();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          // Only the mobile drawer slide animates (transform); the desktop collapse
          // changes width instantly (no expand/collapse animation).
          "fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col border-border border-r bg-card transition-transform md:static md:translate-x-0 md:transition-none",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          collapsed ? "md:w-16" : "md:w-60",
        )}
      >
        {topSlot}

        {/* Header — px-3.5 centers the 36px logo box on the rail centerline so it
            doesn't shift horizontally when collapsing. */}
        <div className="flex items-center gap-2.5 px-3.5 py-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            {brand.icon}
          </div>
          <span className={cn("min-w-0 truncate font-semibold", labelCls)}>
            {brand.name}
          </span>
        </div>

        {headerAction && (
          <div className={cn("px-3 pb-2", collapsed && "md:hidden")}>
            {headerAction}
          </div>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((it) => (
            <button
              type="button"
              key={it.key}
              onClick={() => choose(it.key)}
              title={collapsed ? it.label : undefined}
              className={cn(
                // Transparent border on every item so the active hairline doesn't shift layout.
                "flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-transparent px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                activeKey === it.key
                  ? "border-border bg-card font-semibold text-foreground shadow-sm [&_svg]:text-primary"
                  : "text-foreground hover:bg-accent",
              )}
            >
              <span className="flex items-center gap-2.5">
                {it.icon}
                <span className={labelCls}>{it.label}</span>
              </span>
              {it.badge != null && it.badge !== "" && it.badge !== 0 && (
                <Badge variant="default" className={labelCls}>
                  {it.badge}
                </Badge>
              )}
            </button>
          ))}

          {children}
        </nav>

        {/* Footer: inset divider, then the account card (the whole card is the menu
            trigger — no ⋯/chevron), then action icons. */}
        <div className="mx-3 border-border border-t" />
        <div className="p-3">
          {account && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  title={collapsed ? account.name || "Account" : undefined}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md border border-border p-1.5 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    collapsed && "md:justify-center md:border-0 md:p-1",
                  )}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-medium text-primary text-xs">
                    {initial}
                  </span>
                  <span
                    className={cn(
                      "flex min-w-0 flex-1 flex-col leading-tight",
                      labelCls,
                    )}
                  >
                    <span className="truncate font-medium text-sm">
                      {account.name}
                    </span>
                    {account.secondary && (
                      <span className="truncate text-muted-foreground text-xs">
                        {account.secondary}
                      </span>
                    )}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" className="w-52">
                {account.onProfile && (
                  <DropdownMenuItem
                    onSelect={() =>
                      account.onProfile && afterMenu(account.onProfile)
                    }
                  >
                    <UserCircle size={16} className="text-muted-foreground" />
                    Profile
                  </DropdownMenuItem>
                )}
                {account.menuExtra}
                {account.onSignOut && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() =>
                        account.onSignOut && afterMenu(account.onSignOut)
                      }
                    >
                      <LogOut size={16} className="text-muted-foreground" />
                      Sign out
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Action icons: settings · theme · collapse. Horizontal when expanded;
              vertical stack on the collapsed rail. */}
          <div
            className={cn(
              "flex gap-1",
              account && "mt-1",
              collapsed && "md:flex-col",
            )}
          >
            {onSettings && (
              <button
                type="button"
                onClick={onSettings}
                title="Settings"
                aria-label="Settings"
                className={cn(
                  "flex h-9 flex-1 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  collapsed && "md:w-full md:flex-none",
                )}
              >
                <Settings size={17} />
              </button>
            )}
            {theme && (
              <button
                type="button"
                onClick={theme.onToggle}
                title={theme.dark ? "Light mode" : "Dark mode"}
                aria-label={theme.dark ? "Light mode" : "Dark mode"}
                className={cn(
                  "flex h-9 flex-1 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  collapsed && "md:w-full md:flex-none",
                )}
              >
                {theme.dark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleCollapsed}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(
                "hidden h-9 flex-1 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground md:flex focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                collapsed && "md:w-full md:flex-none",
              )}
            >
              {collapsed ? (
                <ChevronRight size={17} />
              ) : (
                <ChevronLeft size={17} />
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
