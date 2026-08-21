import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { IS_DEV_MODE, useDevAuth } from "@/context/DevAuthContext";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import {
  type NotifType,
  relativeTime,
  useNotifications,
} from "@/hooks/useNotifications";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart2,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  HandCoins,
  Heart,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PlusSquare,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  TrendingDown,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

type SidebarRole = "user" | "agent" | "admin";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

const userSections: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Favorites", href: "/favorites", icon: Heart },
      { label: "Saved Searches", href: "/saved-searches", icon: Search },
      { label: "Messages", href: "/messages", icon: MessageSquare },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: User },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const agentSections: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/agent", icon: LayoutDashboard },
      { label: "My Listings", href: "/agent/listings", icon: Building2 },
      {
        label: "Create Listing",
        href: "/agent/listings/create",
        icon: PlusSquare,
      },
      { label: "Inquiries", href: "/agent/inquiries", icon: Inbox },
      {
        label: "Showings",
        href: "/agent/showings",
        icon: CalendarDays,
      },
      { label: "Offers", href: "/agent/offers", icon: HandCoins },
      { label: "CMA Tool", href: "/agent/cma", icon: BarChart2 },
    ],
  },
];

const adminSections: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Listings", href: "/admin/listings", icon: Building2 },
      { label: "Users", href: "/admin/users", icon: Users },
    ],
  },
];

function getSections(role: SidebarRole): NavSection[] {
  if (role === "agent") return agentSections;
  if (role === "admin") return adminSections;
  return userSections;
}

interface RoleConfig {
  label: string;
  icon: React.ElementType;
  color: string;
}

const roleConfigs: Record<SidebarRole, RoleConfig> = {
  user: {
    label: "Buyer",
    icon: User,
    color: "text-sidebar-accent-foreground bg-sidebar-accent",
  },
  agent: {
    label: "Agent",
    icon: Building2,
    color: "text-sidebar-accent-foreground bg-sidebar-accent",
  },
  admin: {
    label: "Admin",
    icon: ShieldCheck,
    color: "text-sidebar-accent-foreground bg-sidebar-accent",
  },
};

function NotificationIcon({ type }: { type: NotifType }) {
  const cls = "w-4 h-4";
  if (type === "offer") return <Tag className={cls} />;
  if (type === "showing") return <CalendarDays className={cls} />;
  if (type === "listing") return <Building2 className={cls} />;
  if (type === "inquiry") return <MessageSquare className={cls} />;
  if (type === "priceAlert") return <TrendingDown className={cls} />;
  if (type === "savedSearchMatch") return <Search className={cls} />;
  return <Home className={cls} />;
}

export default function DashboardLayout() {
  const { location } = useRouterState();
  const path = location.pathname;
  const { principal, logout } = useAuth();
  const { isDevMode, devRole } = useDevAuth();
  const { actor } = useActor();

  // C1: Initialize from URL path for fast first render, then update from backend
  const [userRole, setUserRole] = useState<SidebarRole>(() => {
    if (IS_DEV_MODE && isDevMode && devRole) {
      if (devRole === "admin") return "admin";
      if (devRole === "agent") return "agent";
      return "user";
    }
    return path.startsWith("/admin")
      ? "admin"
      : path.startsWith("/agent")
        ? "agent"
        : "user";
  });

  // C1: Update role from real backend data after actor is ready
  useEffect(() => {
    if (!actor) return;
    actor
      .isCallerAdmin()
      .then((isAdmin) => {
        if (isAdmin) {
          setUserRole("admin");
          return;
        }
        actor
          .getCallerUserProfile()
          .then((profile) => {
            if (!profile) return;
            const role =
              typeof profile.role === "string"
                ? profile.role
                : Object.keys(profile.role as Record<string, null>)[0];
            if (role === "agent") setUserRole("agent");
            else setUserRole("user");
          })
          .catch(() => {});
      })
      .catch(() => {});
  }, [actor]);

  const sections = getSections(userRole);
  const config = roleConfigs[userRole];
  const RoleIcon = config.icon;

  const initials = principal
    ? principal.toString().slice(0, 2).toUpperCase()
    : "U";

  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications(principal?.toString());

  const isActive = (href: string) => {
    if (
      href === "/agent" ||
      href === "/admin" ||
      href === "/dashboard" ||
      href === "/agent/listings"
    ) {
      return path === href;
    }
    return path.startsWith(href);
  };

  const toolbarOffset = IS_DEV_MODE ? 36 : 0;

  return (
    <div className="flex flex-col h-screen">
      {/* Fixed Header */}
      <header
        className="shrink-0 h-16 bg-card border-b border-border shadow-xs z-50 flex items-center"
        style={{ marginTop: toolbarOffset }}
      >
        <div className="container-page w-full">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2.5"
              data-ocid="header.nav.link"
            >
              <span className="font-display text-xl font-bold text-foreground tracking-tight">
                EstateFlow
              </span>
            </Link>

            <div className="flex items-center gap-1.5">
              {/* Notifications Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="relative p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent transition-colors duration-150"
                    data-ocid="header.notifications.button"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold flex items-center justify-center px-1 shadow-sm">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-80"
                  data-ocid="header.notifications.dropdown_menu"
                >
                  <DropdownMenuLabel className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>Notifications</span>
                      {notifications.filter(
                        (n) => n.type === "priceAlert" && !n.isRead,
                      ).length > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded-full bg-success/15 text-success">
                          <TrendingDown className="w-2.5 h-2.5" />
                          {
                            notifications.filter(
                              (n) => n.type === "priceAlert" && !n.isRead,
                            ).length
                          }{" "}
                          price{" "}
                          {notifications.filter(
                            (n) => n.type === "priceAlert" && !n.isRead,
                          ).length === 1
                            ? "alert"
                            : "alerts"}
                        </span>
                      )}
                      {notifications.filter(
                        (n) => n.type === "savedSearchMatch" && !n.isRead,
                      ).length > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                          <Search className="w-2.5 h-2.5" />
                          {
                            notifications.filter(
                              (n) => n.type === "savedSearchMatch" && !n.isRead,
                            ).length
                          }{" "}
                          new
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-normal text-muted-foreground">
                      {unreadCount > 0
                        ? `${unreadCount} unread`
                        : "All caught up"}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="justify-end text-xs text-muted-foreground cursor-pointer hover:text-foreground"
                    onClick={markAllRead}
                    data-ocid="header.notifications.mark_all_read"
                  >
                    Mark all as read
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {notifications.length === 0 ? (
                    <div className="px-3 py-6 text-center">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-muted-foreground/40" />
                      <p className="text-xs text-muted-foreground">
                        No notifications yet
                      </p>
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((notif) => {
                      const isPriceAlert = notif.type === "priceAlert";
                      const isSavedSearchMatch =
                        notif.type === "savedSearchMatch";
                      const isHighlighted = isPriceAlert || isSavedSearchMatch;
                      const highlightBg = isPriceAlert
                        ? "border-l-2 border-success bg-success/5"
                        : isSavedSearchMatch
                          ? "border-l-2 border-primary/40 bg-primary/5"
                          : "";
                      const iconBg = isPriceAlert
                        ? "bg-success/15"
                        : isSavedSearchMatch
                          ? "bg-primary/10"
                          : "bg-primary/10";
                      const iconColor = isPriceAlert
                        ? "text-success"
                        : "text-primary";
                      const itemContent = (
                        <>
                          <div
                            className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 relative ${iconBg}`}
                          >
                            <span className={iconColor}>
                              <NotificationIcon type={notif.type} />
                            </span>
                            {!notif.isRead && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary border border-card" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs leading-snug ${isHighlighted ? "line-clamp-3" : "line-clamp-2"} ${notif.isRead ? "text-muted-foreground" : "font-medium text-foreground"}`}
                            >
                              {isSavedSearchMatch
                                ? "New listing matches your search"
                                : notif.title}
                            </p>
                            {notif.message && !isHighlighted && (
                              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                {notif.message}
                              </p>
                            )}
                            {isSavedSearchMatch && notif.title && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                                {notif.title}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {relativeTime(notif.createdAt)}
                            </p>
                          </div>
                        </>
                      );
                      return (
                        <DropdownMenuItem
                          key={notif.id}
                          className={`flex items-start gap-3 px-3 py-2.5 cursor-pointer ${highlightBg}`}
                          onClick={() => markRead(notif.id)}
                          data-ocid="header.notifications.item"
                          asChild={isSavedSearchMatch && !!notif.propertyId}
                        >
                          {isSavedSearchMatch && notif.propertyId ? (
                            <Link
                              to="/listings/$id"
                              params={{ id: notif.propertyId }}
                            >
                              {itemContent}
                            </Link>
                          ) : (
                            itemContent
                          )}
                        </DropdownMenuItem>
                      );
                    })
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to="/messages"
                      className="justify-center text-xs font-medium text-primary py-2"
                      data-ocid="header.notifications.link"
                    >
                      View all notifications
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-accent transition-colors duration-150"
                  >
                    <Avatar className="w-7 h-7">
                      <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden sm:block text-foreground">
                      My Account
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem asChild>
                    <Link to="/profile" data-ocid="header.nav.link">
                      <User className="w-4 h-4 mr-2" /> My Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/settings" data-ocid="header.nav.link">
                      <Settings className="w-4 h-4 mr-2" /> Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="text-destructive focus:text-destructive cursor-pointer"
                    data-ocid="header.nav.button"
                  >
                    <LogOut className="w-4 h-4 mr-2" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Body: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="hidden md:flex w-sidebar shrink-0 flex-col overflow-hidden bg-sidebar border-r border-sidebar-border">
          {/* Search — pinned at the top of the rail (canon) */}
          <div className="px-3 pt-4 pb-1">
            <Link
              to="/listings"
              className="flex w-full items-center gap-2.5 rounded-lg bg-sidebar-accent px-3 py-2.5 text-sm font-medium text-sidebar-accent-foreground transition hover:brightness-[0.98]"
              data-ocid="sidebar.search"
            >
              <Search className="h-4 w-4 shrink-0" />
              Search listings
            </Link>
          </div>

          {/* Role badge row */}
          <div className="px-4 pt-3 pb-4">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full ${config.color}`}
            >
              <RoleIcon className="w-3 h-3" />
              {config.label}
            </span>
          </div>

          {/* Nav */}
          <ScrollArea className="flex-1 px-3">
            <nav className="space-y-5 pb-4">
              {sections.map((section, si) => (
                <div key={section.title ?? `section-${si}`}>
                  {section.title && (
                    <p className="px-3 mb-1.5 text-xs font-semibold tracking-wider uppercase text-sidebar-foreground/50">
                      {section.title}
                    </p>
                  )}
                  <div className="space-y-0.5">
                    {section.items.map((link) => {
                      const Icon = link.icon;
                      const active = isActive(link.href);
                      return (
                        <Link
                          key={link.href}
                          to={link.href}
                          className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                            active
                              ? "border-l-accent border-primary bg-sidebar-accent text-sidebar-accent-foreground pl-2.5"
                              : "border-l-accent border-transparent text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-secondary pl-2.5"
                          }`}
                          data-ocid="sidebar.nav.link"
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                              active
                                ? "text-sidebar-accent-foreground"
                                : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
                            }`}
                          />
                          <span className={active ? "font-semibold" : ""}>
                            {link.label}
                          </span>
                          {link.badge ? (
                            <span
                              className="ml-auto min-w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold flex items-center justify-center px-1"
                              data-ocid="sidebar.messages.badge"
                            >
                              {link.badge}
                            </span>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </ScrollArea>

          {/* Divider */}
          <Separator className="bg-sidebar-foreground/10" />

          {/* Back to site */}
          <div className="px-3 py-2">
            <Link
              to="/"
              className="group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/50 hover:text-sidebar-foreground/80 transition-colors duration-150 border-l-accent border-transparent pl-2.5"
              data-ocid="sidebar.nav.link"
            >
              <Home className="w-4 h-4 shrink-0 text-sidebar-foreground/40 group-hover:text-sidebar-foreground/60 transition-colors duration-150" />
              Back to Site
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 w-full overflow-y-auto bg-background">
          <div className="container-page py-8 page-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
