import { ConversationSkeleton, MessageSkeleton } from "@/components/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { useBackendListing } from "@/hooks/useBackendListings";
import { queryKeys } from "@/lib/queryKeys";
import { formatMessageTime, timeAgo } from "@/utils/formatters";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Info, MessageSquare, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Conversation = {
  id: bigint;
  propertyId: bigint;
  propertyTitle: string;
  buyerId: any;
  agentId: [] | [any];
  lastMessage: string;
  lastMessageAt: bigint;
  createdAt: bigint;
};

type Message = {
  id: bigint;
  conversationId: bigint;
  senderId: any;
  text: string;
  timestamp: bigint;
};

// Compact property context bar shown above the message thread
function PropertyContextBar({ propertyId }: { propertyId: bigint }) {
  const id = propertyId.toString();
  const { data: listing, isLoading } = useBackendListing(id);

  // While loading: skeleton that holds the same height so layout never shifts
  if (isLoading) {
    return (
      <div className="mx-4 mt-3 mb-0 flex items-center gap-3 bg-card border border-border rounded-md p-3">
        <Skeleton className="w-[85px] h-[64px] rounded-sm shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    );
  }

  // If fetch failed or returned nothing, hide the bar entirely
  if (!listing) return null;

  const photoUrl = listing.imageUrl ?? null;
  const street = listing.address ?? "";
  const cityStateZip = [listing.city, listing.state, listing.zipCode]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mx-4 mt-3 mb-0 flex items-center gap-3 bg-card border border-border rounded-md p-3">
      {/* Thumbnail */}
      <div className="w-[85px] h-[64px] shrink-0 rounded-sm overflow-hidden bg-muted">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-muted-foreground text-xs">No photo</span>
          </div>
        )}
      </div>
      {/* Address + link */}
      <div className="flex-1 min-w-0">
        {street && (
          <p className="text-sm font-medium text-foreground truncate leading-snug">
            {street}
          </p>
        )}
        {cityStateZip && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {cityStateZip}
          </p>
        )}
        <Link
          to="/listings/$id"
          params={{ id }}
          className="text-xs text-primary hover:underline mt-1 inline-block"
          data-ocid="messages.view_listing_link"
        >
          View listing
        </Link>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<bigint | null>(null);
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: convsLoading } = useQuery<
    Conversation[]
  >({
    queryKey: queryKeys.conversations(),
    queryFn: async () => {
      if (!actor) return [];
      return (actor as any).getMyConversations();
    },
    enabled: !!actor && !isFetching,
    select: (data) =>
      [...data].sort((a, b) => Number(b.lastMessageAt - a.lastMessageAt)),
  });

  const { data: messages, isLoading: msgsLoading } = useQuery<Message[]>({
    queryKey: queryKeys.messages(selectedId?.toString()),
    queryFn: async () => {
      if (!actor || !selectedId) return [];
      return (actor as any).getConversationMessages(selectedId);
    },
    enabled: !!actor && !isFetching && selectedId !== null,
  });

  const sendMutation = useMutation({
    mutationFn: async (text: string) => {
      if (!actor || !selectedId) throw new Error("No conversation selected");
      return (actor as any).sendMessage(selectedId, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.messages(selectedId?.toString()),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations() });
      setDraft("");
    },
    onError: () => {
      toast.error("Failed to send message");
    },
  });

  // Auto-select first conversation
  useEffect(() => {
    if (conversations && conversations.length > 0 && selectedId === null) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  // Scroll to bottom when message count changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally triggered by message count only
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  const handleSend = () => {
    if (!draft.trim() || sendMutation.isPending) return;
    sendMutation.mutate(draft.trim());
  };

  const activeConv = conversations?.find((c) => c.id === selectedId);
  const principalStr = principal?.toString();
  const isSelf = (senderId: any) => senderId?.toString() === principalStr;

  // Determine if agent has replied: last message was from someone who is not the buyer
  function getConversationStatus(conv: Conversation): "replied" | "sent" {
    if (!conv.lastMessage) return "sent";
    // For the active conversation, use actual messages
    if (conv.id === selectedId && messages && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      // If the last message was NOT from the current user (buyer), agent replied
      return !isSelf(lastMsg.senderId) ? "replied" : "sent";
    }
    // For other conversations: if agentId is set and buyerId is the principal,
    // we can't know who sent last without fetching messages.
    // Use agentId presence as a proxy: if agentId exists and is different from buyer,
    // it means the conversation has an agent involved — check buyerId
    if (conv.agentId && conv.buyerId?.toString() !== principalStr) {
      // This conversation's buyer is someone else (we're the agent)
      return "sent";
    }
    // If buyerId is us, the agent may have replied if agentId is set
    if (conv.agentId) return "replied";
    return "sent";
  }

  function isUnread(conv: Conversation): boolean {
    if (!conv.lastMessage) return false;
    // For the active conversation, use actual messages
    if (conv.id === selectedId && messages && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      // Unread if last message was sent by someone else (not us)
      return !isSelf(lastMsg.senderId);
    }
    // For non-active conversations: unread if agent has replied (agentId set)
    // and it's not the selected conversation
    if (conv.id === selectedId) return false;
    return !!(conv.agentId && conv.buyerId?.toString() === principalStr);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Messages
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your conversations with agents
        </p>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 border border-border rounded-lg px-3 py-2">
        <Info className="w-3.5 h-3.5 shrink-0 text-primary/70" />
        <span>
          Messages are synced to your account. Response times may vary by agent.
        </span>
      </div>

      {/* Empty state: no conversations — show mock data */}
      {!convsLoading && conversations?.length === 0 && (
        <EmptyState
          icon={MessageSquare}
          title="No messages yet"
          description="Contact an agent from any listing to start a conversation."
        />
      )}

      {(convsLoading || (conversations && conversations.length > 0)) && (
        <div className="bg-card border border-border rounded-xl card-shadow overflow-hidden h-[var(--map-height)]">
          <div className="flex h-full">
            {/* Thread List */}
            <div className="w-80 shrink-0 border-r border-border flex flex-col">
              <div className="p-4 border-b border-border">
                {convsLoading ? (
                  <div className="h-4 w-28 rounded-md bg-muted animate-pulse" />
                ) : (
                  <p className="text-sm font-semibold text-foreground">
                    {conversations?.length ?? 0} Conversation
                    {conversations?.length !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {convsLoading
                  ? [0, 1, 2].map((k) => <ConversationSkeleton key={k} />)
                  : conversations?.map((conv, i) => {
                      const status = getConversationStatus(conv);
                      const unread = isUnread(conv);
                      return (
                        <button
                          type="button"
                          key={conv.id.toString()}
                          onClick={() => setSelectedId(conv.id)}
                          className={`w-full text-left p-4 border-b border-border hover:bg-primary/5 transition-colors duration-150 ${
                            selectedId === conv.id
                              ? "bg-primary/5 border-l-2 border-l-primary"
                              : "border-l-2 border-l-transparent"
                          }`}
                          data-ocid={`messages.item.${i + 1}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="relative shrink-0">
                              <Avatar className="w-10 h-10">
                                <AvatarFallback>
                                  {conv.propertyTitle[0]?.toUpperCase() ?? "P"}
                                </AvatarFallback>
                              </Avatar>
                              {unread && (
                                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-primary border-2 border-card" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <p
                                  className={`text-sm truncate ${
                                    unread
                                      ? "font-bold text-foreground"
                                      : "font-semibold text-foreground"
                                  }`}
                                >
                                  {conv.propertyTitle}
                                </p>
                                <span className="text-xs text-muted-foreground shrink-0">
                                  {timeAgo(conv.lastMessageAt)}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground truncate mb-1.5">
                                {conv.lastMessage || "No messages yet"}
                              </p>
                              <Badge
                                variant={
                                  status === "replied" ? "default" : "secondary"
                                }
                                className="badge-xs h-4"
                              >
                                {status === "replied"
                                  ? "Agent Replied"
                                  : "Sent"}
                              </Badge>
                            </div>
                          </div>
                        </button>
                      );
                    })}
              </div>
            </div>

            {/* Conversation Panel */}
            <div className="flex-1 flex flex-col">
              {activeConv ? (
                <>
                  <div className="p-4 border-b border-border flex items-center gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>
                        {activeConv.propertyTitle[0]?.toUpperCase() ?? "P"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-foreground text-sm">
                        {activeConv.propertyTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Agent conversation
                      </p>
                    </div>
                  </div>

                  <PropertyContextBar propertyId={activeConv.propertyId} />

                  <div className="flex-1 p-4 overflow-y-auto space-y-3 border-t border-border">
                    {msgsLoading
                      ? [0, 1, 2, 3].map((i) => (
                          <MessageSkeleton
                            key={i}
                            align={i % 2 === 0 ? "left" : "right"}
                          />
                        ))
                      : messages?.map((msg) => {
                          const self = isSelf(msg.senderId);
                          return (
                            <div
                              key={msg.id.toString()}
                              className={`flex ${
                                self ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-xs px-4 py-2.5 rounded-xl ${
                                  self
                                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                                    : "bg-muted text-foreground rounded-tl-sm"
                                }`}
                              >
                                <p className="text-xs font-medium mb-0.5 opacity-70">
                                  {self ? "You" : "Agent"}
                                </p>
                                <p className="text-sm leading-relaxed">
                                  {msg.text}
                                </p>
                                <p
                                  className={`text-xs mt-1 ${
                                    self
                                      ? "text-primary-foreground/85"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {formatMessageTime(msg.timestamp)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="p-4 border-t border-border flex gap-3">
                    <Input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && !e.shiftKey && handleSend()
                      }
                      placeholder="Type a message..."
                      className="flex-1"
                      data-ocid="messages.input"
                    />
                    <Button
                      size="sm"
                      onClick={handleSend}
                      disabled={!draft.trim() || sendMutation.isPending}
                      data-ocid="messages.submit_button"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div
                  className="flex-1 flex items-center justify-center"
                  data-ocid="messages.empty_state"
                >
                  <EmptyState
                    icon={MessageSquare}
                    title="Select a conversation"
                    description="Choose a thread from the left to read messages."
                    data-ocid="messages.conversation_empty_state"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
