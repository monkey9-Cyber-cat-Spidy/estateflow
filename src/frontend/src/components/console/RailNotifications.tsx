import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import {
  type NotifType,
  relativeTime,
  useNotifications,
} from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  CalendarDays,
  Home,
  MessageSquare,
  Search,
  Tag,
  TrendingDown,
} from "lucide-react";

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

/**
 * Notifications, moved from the retired global header into the console rail
 * (board spec: the agent console has no top header). Renders as a nav-row-
 * styled trigger inside AppSidebar's `children` slot; the panel opens to the
 * right of the rail.
 */
export default function RailNotifications({
  collapsed,
}: {
  collapsed: boolean;
}) {
  const { principal } = useAuth();
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications(principal?.toString());
  const labelCls = collapsed ? "md:hidden" : "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          title={collapsed ? "Notifications" : undefined}
          className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-transparent px-3 text-sm font-medium text-foreground transition hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="flex items-center gap-2.5">
            <Bell size={18} />
            <span className={labelCls}>Notifications</span>
          </span>
          {unreadCount > 0 && (
            <Badge variant="default" className={cn(labelCls)}>
              {unreadCount}
            </Badge>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="start" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          <span className="text-xs font-normal text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length > 0 && (
          <>
            <DropdownMenuItem
              className="justify-end text-xs text-muted-foreground cursor-pointer hover:text-foreground"
              onClick={markAllRead}
            >
              Mark all as read
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {notifications.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <Bell className="w-8 h-8 mx-auto mb-2 text-muted-foreground/40" />
            <p className="text-xs text-muted-foreground">
              No notifications yet
            </p>
          </div>
        ) : (
          notifications.slice(0, 8).map((notif) => (
            <DropdownMenuItem
              key={notif.id}
              className="flex items-start gap-3 px-3 py-2.5 cursor-pointer"
              onClick={() => markRead(notif.id)}
            >
              <div className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <span className="text-primary">
                  <NotificationIcon type={notif.type} />
                </span>
                {!notif.isRead && (
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-card bg-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-xs leading-snug line-clamp-2",
                    notif.isRead
                      ? "text-muted-foreground"
                      : "font-medium text-foreground",
                  )}
                >
                  {notif.title}
                </p>
                {notif.message && (
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                    {notif.message}
                  </p>
                )}
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {relativeTime(notif.createdAt)}
                </p>
              </div>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            to="/messages"
            className="justify-center py-2 text-xs font-medium text-primary"
          >
            View all notifications
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
