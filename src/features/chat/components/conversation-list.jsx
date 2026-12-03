"use client";

import { MessageCircle, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useAuth } from "@/features/auth/store/auth-context";
import { useConversations } from "@/features/conversations/hooks/use-conversations";

import { ConversationItem } from "./conversation-item";
import Link from "next/link";

export function ConversationList({
  selectedConversationId,
  onSelectConversation,
  searchQuery = "",
}) {
  const { user, accessToken } = useAuth();

  const {
    conversations,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
  } = useConversations(accessToken);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredConversations = conversations.filter((conversation) => {
    const participants = conversation.participants || [];

    const participantNames = participants
      .map((participant) => participant.username || "")
      .join(" ");

    const lastMessage = conversation.last_message_content || "";

    return `${participantNames} ${lastMessage}`
      .toLowerCase()
      .includes(normalizedQuery);
  });

  return (
    <section className="flex h-full min-h-0 flex-col">
      {/* Section heading */}
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-4 pt-4 sm:pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Messages
        </h2>

        <Link
          href="/chat/new"
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus size={16} />
          <span>New message</span>
        </Link>
      </div>

      {/* Conversation results */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loading text="Loading conversations..." />
          </div>
        ) : error && conversations.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-sm text-danger">{error}</p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={refresh}
            >
              Try again
            </Button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <MessageCircle className="mb-3 h-9 w-9 text-muted" />

            <p className="text-sm font-medium text-foreground">
              No conversations yet
            </p>

            <p className="mt-1 text-xs leading-5 text-muted">
              Start a new conversation to see your messages here.
            </p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <Search className="mb-3 h-8 w-8 text-muted" />

            <p className="text-sm font-medium text-foreground">
              No results found
            </p>

            <p className="mt-1 text-xs text-muted">
              Try searching with another name or message.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              {filteredConversations.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  currentUserId={user?.id}
                  isSelected={conversation.id === selectedConversationId}
                  onClick={() => onSelectConversation(conversation)}
                />
              ))}
            </div>

            {error && <p className="px-3 py-2 text-xs text-danger">{error}</p>}

            {/* Pagination */}
            {!normalizedQuery && hasMore && (
              <div className="flex justify-center py-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  loading={isLoadingMore}
                  disabled={isLoadingMore}
                  onClick={loadMore}
                >
                  Load more
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
