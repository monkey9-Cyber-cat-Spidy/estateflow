import type { UserProfile } from "@/backend";
import EmptyState from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActor } from "@/hooks/useActor";
import type { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, ShieldOff, Users } from "lucide-react";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

function roleBadgeVariant(
  role: string,
): "default" | "secondary" | "outline" | "destructive" {
  if (role === "admin") return "destructive";
  if (role === "agent") return "default";
  return "secondary";
}

export default function AdminUsersPage() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery<Array<[Principal, UserProfile]>>({
    queryKey: queryKeys.admin.users(),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });

  const suspendMutation = useMutation({
    mutationFn: async ({
      principal,
      suspend,
    }: {
      principal: Principal;
      suspend: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      await actor.suspendUser(principal, suspend);
    },
    onSuccess: (_data, { suspend }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() });
      toast.success(suspend ? "User suspended" : "User reinstated");
    },
    onError: () => {
      toast.error("Failed to update user status");
    },
  });

  const hasRealUsers = users && users.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">All Users</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading
            ? "Loading..."
            : hasRealUsers
              ? `${users.length} registered users`
              : "0 registered users"}
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl card-shadow overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <Table data-ocid="admin.users.table">
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  User
                </TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Email
                </TableHead>
                <TableHead className="hidden md:table-cell text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Role
                </TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Status
                </TableHead>
                <TableHead className="hidden lg:table-cell text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Joined
                </TableHead>
                <TableHead className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!hasRealUsers ? (
                <TableRow>
                  <TableCell colSpan={6} className="p-0">
                    <EmptyState
                      icon={Users}
                      title="No users yet"
                      description="Users who sign up for EstateFlow will appear here."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                users.map(([principal, profile], idx) => (
                  <TableRow
                    key={principal.toString()}
                    className="hover:bg-primary/5 transition-colors"
                    data-ocid={`admin.users.row.${idx + 1}`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                          <span className="text-xs font-semibold text-muted-foreground">
                            {(profile.name || "?").charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-medium text-foreground text-sm">
                          {profile.name || "—"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {profile.email || "—"}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge
                        variant={roleBadgeVariant(profile.role)}
                        className="capitalize text-xs"
                      >
                        {profile.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {profile.isSuspended ? (
                        <Badge variant="destructive" className="text-xs">
                          Suspended
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-xs text-success border-success/30 bg-success/10"
                        >
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">
                      {profile.createdAt && profile.createdAt !== 0n
                        ? new Date(
                            Number(profile.createdAt) / 1_000_000,
                          ).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {profile.isSuspended ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-3 text-xs border-success/30 text-success hover:bg-success/10"
                          disabled={suspendMutation.isPending}
                          onClick={() =>
                            suspendMutation.mutate({
                              principal,
                              suspend: false,
                            })
                          }
                          data-ocid={`admin.users.save_button.${idx + 1}`}
                        >
                          <ShieldCheck className="w-3 h-3 mr-1" />
                          Reinstate
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-3 text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
                          disabled={suspendMutation.isPending}
                          onClick={() =>
                            suspendMutation.mutate({ principal, suspend: true })
                          }
                          data-ocid={`admin.users.delete_button.${idx + 1}`}
                        >
                          <ShieldOff className="w-3 h-3 mr-1" />
                          Suspend
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
