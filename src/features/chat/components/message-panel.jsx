"use client";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";
import { useAuth } from "@/features/auth/store/auth-context";
import { useMessages } from "@/features/messages/hooks/use-messages";
import { useConversationSocket } from "@/features/realtime/hooks/use-conversation-socket";
import { useTypingIndicator } from "@/features/realtime/hooks/use-typing-indicator";
import { useState, useEffect, useRef } from "react";

function formatMessageTime(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessagePanel({
  conversation,
  accessToken,
  socket,
  isConnected,
}) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const messagesContainerRef = useRef(null);
  const previousConversationIdRef = useRef(conversation.id);
  const shouldJumpToLatestRef = useRef(true);

  const {
    messages,
    isLoading,
    isSending,
    error,
    sendError,
    sendMessage,
    receiveMessage,
  } = useMessages(conversation.id, accessToken, socket, isConnected);

  const { typingUsers, startTyping, stopTyping } = useTypingIndicator({
    socket,
    isConnected,
    conversationId: conversation.id,
  });

  const { isJoined } = useConversationSocket({
    socket,
    isConnected,
    conversationId: conversation.id,
    userId: user?.id,
    onNewMessage: receiveMessage,
  });

  useEffect(() => {
    if (previousConversationIdRef.current !== conversation.id) {
      previousConversationIdRef.current = conversation.id;
      shouldJumpToLatestRef.current = true;
    }

    if (isLoading) return;

    const container = messagesContainerRef.current;

    if (!container) return;

    if (shouldJumpToLatestRef.current) {
      container.scrollTop = container.scrollHeight;
      shouldJumpToLatestRef.current = false;
      return;
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [conversation.id, messages.length, isLoading]);

  const otherParticipants = conversation.participants.filter(
    (participant) => participant.id !== user?.id,
  );

  const conversationName =
    otherParticipants.map((participant) => participant.username).join(",") ||
    "Conversation";

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || isSending || !isJoined) return;

    stopTyping();

    const success = await sendMessage(trimmedContent);

    if (success) {
      setContent("");
    }
  }
  return (
    <section className="flex min-h-0 flex-1 flex-col bg-background">
      {/* Conversation header */}
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-surface px-5">
        <Avatar
          fallback={conversationName.slice(0, 2).toUpperCase()}
          size="md"
        />

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-foreground">
            {conversationName}
          </h2>
          {/* For status */}
          {typingUsers.length > 0 ? (
            <div>
              <p className="text-xs text-muted">
                {typingUsers.length > 0 && (
                  <>
                    {conversation.type === "direct" ? (
                      "Typing"
                    ) : (
                      <>
                        {typingUsers.map((user) => user.username).join(", ")}
                        {typingUsers.length === 1 ? " is" : " are"} typing{" "}
                      </>
                    )}
                    <span className="ml-1 animate-pulse">...</span>
                  </>
                )}
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted">Direct Message</p>
          )}
        </div>
      </header>

      {/* Message history */}
      <div
        ref={messagesContainerRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6"
      >
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loading text="Loading messages..." />
          </div>
        ) : error ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-danger">{error}</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                No messages yet
              </p>

              <p className="mt-1 text-xs text-muted">
                Send a message to start this conversation.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-auto space-y-4">
            {messages.map((message) => {
              const isOwnMessage = message.sender_id === user?.id;

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    isOwnMessage ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                      isOwnMessage
                        ? "rounded-br-md bg-primary text-white"
                        : "rounded-bl-md border border-border bg-surface text-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">
                      {message.content}
                    </p>

                    <p
                      className={`mt-1 text-right text-[10px] ${
                        isOwnMessage ? "text-white/75" : "text-muted"
                      }`}
                    >
                      {formatMessageTime(message.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {typingUsers.length > 0 && (
          <div className="mt-4 flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-2.5">
              <p className="text-xs text-muted">
                {typingUsers.map((user) => user.username).join(", ")}
                {typingUsers.length === 1 ? " is" : " are"} typing
                <span className="ml-1 animate-pulse">...</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Send error */}
      {sendError && (
        <p className="px-5 pb-2 text-xs text-danger">{sendError}</p>
      )}

      {/* Message composer */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-3 border-t border-border bg-surface p-4"
      >
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Type a message..."
            value={content}
            onChange={(event) => {
              const value = event.target.value;

              setContent(value);

              if (value.trim()) {
                startTyping();
              } else {
                stopTyping();
              }
            }}
            disabled={isSending}
            aria-label="Type a message"
          />
        </div>

        <Button
          type="submit"
          disabled={!content.trim() || isSending || !isJoined}
          loading={isSending}
        >
          Send
        </Button>
      </form>
    </section>
  );
}
