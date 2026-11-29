"use client";

import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useAuth } from "@/features/auth/store/auth-context";
import { useConversations } from "@/features/conversations/hooks/use-conversations";

import { ConversationItem } from "./conversation-item";

export function ConversationList({
  selectedConversationId,
  onSelectConversation,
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

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-4 pb-3 pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Messages
        </h2>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="New conversation"
        >
          +
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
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
          <div className="px-3 py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No conversations yet
            </p>

            <p className="mt-1 text-xs leading-5 text-muted">
              Start a new conversation to see your messages here.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              {conversations.map((conversation) => (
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

            {hasMore && (
              <div className="flex justify-center py-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  loading={isLoadingMore}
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
