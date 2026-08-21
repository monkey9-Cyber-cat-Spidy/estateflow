import { InquiryRowSkeleton, RowSkeletonList } from "@/components/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { formatTimeAgo } from "@/utils/formatters";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, MessageSquare, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

function getPrincipalInitials(principal: string): string {
  return principal.slice(0, 2).toUpperCase();
}

interface FlatInquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  buyerPrincipal: string;
  message: string;
  timestamp: bigint;
  isRead: boolean;
  resolved: boolean;
}

export default function InquiriesPage() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const queryClient = useQueryClient();

  const [replyOpen, setReplyOpen] = useState<Record<string, boolean>>({});
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [resolved, setResolved] = useState<Set<string>>(new Set());
  const { data: flatInquiries = [], isLoading } = useQuery({
    queryKey: queryKeys.agent.inquiries(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      const items = await (actor as any).getInquiriesForAgentCaller();
      const flat: FlatInquiry[] = [];
      for (const item of items) {
        const inq = item.inquiry;
        const listing = await actor
          .getPropertyListing(inq.propertyId)
          .catch(() => null);
        flat.push({
          id: inq.id.toString(),
          propertyId: inq.propertyId.toString(),
          propertyTitle:
            listing?.title ?? `Listing #${inq.propertyId.toString()}`,
          buyerPrincipal: inq.userId.toString(),
          message: inq.message,
          timestamp: inq.timestamp,
          isRead: item.isRead as boolean,
          resolved: false,
        });
      }
      flat.sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1));
      return flat;
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const markReadMutation = useMutation({
    mutationFn: async (inquiryId: string) => {
      if (!actor) return;
      await (actor as any).markInquiryRead(BigInt(inquiryId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.inquiries(principal?.toString()),
      });
    },
  });

  const unreadCount = flatInquiries.filter(
    (inq) => !inq.isRead && !resolved.has(inq.id),
  ).length;

  function markAsRead(id: string) {
    markReadMutation.mutate(id);
  }

  const toggleReply = (id: string) =>
    setReplyOpen((p) => ({ ...p, [id]: !p[id] }));

  // C4: Wire reply to backend messaging
  const handleSendReply = async (inq: FlatInquiry) => {
    const text = replyText[inq.id]?.trim();
    if (!text) return;
    try {
      // Get or create a conversation for this property, then send the reply
      const convId = await (actor as any).createOrGetConversation(
        BigInt(inq.propertyId),
      );
      await (actor as any).sendMessage(convId, text);
      toast.success("Reply sent", {
        description: `Reply to inquiry on "${inq.propertyTitle}" delivered via messages.`,
      });
    } catch {
      toast.error("Failed to send reply");
      return;
    }
    setReplyOpen((p) => ({ ...p, [inq.id]: false }));
    setReplyText((p) => ({ ...p, [inq.id]: "" }));
    setResolved((prev) => new Set(prev).add(inq.id));
    markAsRead(inq.id);
  };

  if (!principal) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inquiries</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Sign in to view inquiries for your listings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Inquiries
          {unreadCount > 0 && (
            <span className="ml-2 inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {unreadCount} unread
            </span>
          )}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading
            ? "Loading inquiries…"
            : `${flatInquiries.length} inquiry${
                flatInquiries.length !== 1 ? "s" : ""
              } across your listings`}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="agent.inquiries.loading_state">
          <InquiryRowSkeleton />
          <InquiryRowSkeleton />
          <InquiryRowSkeleton />
        </div>
      ) : flatInquiries.length === 0 ? (
        <div data-ocid="agent.inquiries.empty_state">
          <EmptyState
            icon={MessageSquare}
            title="No inquiries yet"
            description="When buyers message about your listings, they will appear here"
          />
        </div>
      ) : (
        <div className="space-y-4">
          {flatInquiries.map((inq, i) => {
            const isResolved = resolved.has(inq.id);
            const isRead = inq.isRead || isResolved;
            return (
              <div
                key={inq.id}
                className={`bg-card border rounded-xl p-5 card-shadow transition-all ${
                  isResolved
                    ? "opacity-60 border-border"
                    : isRead
                      ? "border-border"
                      : "border-primary/30 ring-1 ring-primary/10"
                }`}
                data-ocid={`agent.inquiries.item.${i + 1}`}
              >
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="text-xs font-semibold">
                        {getPrincipalInitials(inq.buyerPrincipal)}
                      </AvatarFallback>
                    </Avatar>
                    {!inq.isRead && !resolved.has(inq.id) && (
                      <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-primary border-2 border-card" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <div>
                        <span
                          className={`text-sm font-mono ${
                            !isRead
                              ? "font-bold text-foreground"
                              : "font-semibold text-foreground"
                          }`}
                        >
                          {inq.buyerPrincipal.slice(0, 6)}...
                          {inq.buyerPrincipal.slice(-4)}
                        </span>
                        <span className="text-muted-foreground text-xs ml-2">
                          re: {inq.propertyTitle}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted-foreground">
                          {formatTimeAgo(inq.timestamp)}
                        </span>
                        {isResolved ? (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Resolved
                          </Badge>
                        ) : isRead ? (
                          <Badge variant="outline" className="text-xs">
                            Read
                          </Badge>
                        ) : (
                          <Badge className="text-xs bg-primary/10 text-primary border-primary/20">
                            New
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                      {inq.message}
                    </p>
                    <div className="mt-3 flex gap-2 flex-wrap">
                      {!isResolved && !isRead && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => markAsRead(inq.id)}
                          data-ocid={`agent.inquiries.secondary_button.${i + 1}`}
                        >
                          Mark as Read
                        </Button>
                      )}
                      {!isResolved && (
                        <Button
                          size="sm"
                          variant={replyOpen[inq.id] ? "secondary" : "default"}
                          onClick={() => {
                            toggleReply(inq.id);
                            if (!isRead) markAsRead(inq.id);
                          }}
                          data-ocid={`agent.inquiries.button.${i + 1}`}
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                          {replyOpen[inq.id] ? "Cancel" : "Reply"}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        data-ocid={`agent.inquiries.link.${i + 1}`}
                      >
                        <Link
                          to="/listings/$id"
                          params={{ id: inq.propertyId }}
                        >
                          View Listing
                        </Link>
                      </Button>
                    </div>

                    {replyOpen[inq.id] && (
                      <div
                        className="mt-3 space-y-2"
                        data-ocid={`agent.inquiries.panel.${i + 1}`}
                      >
                        <Textarea
                          value={replyText[inq.id] ?? ""}
                          onChange={(e) =>
                            setReplyText((p) => ({
                              ...p,
                              [inq.id]: e.target.value,
                            }))
                          }
                          placeholder="Write your reply…"
                          rows={3}
                          className="resize-none text-sm"
                          data-ocid={`agent.inquiries.textarea.${i + 1}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSendReply(inq)}
                          disabled={!replyText[inq.id]?.trim()}
                          data-ocid={`agent.inquiries.submit_button.${i + 1}`}
                        >
                          <Send className="w-3.5 h-3.5 mr-1.5" /> Send Reply
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
