"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { ArrowLeft, Check, CheckCheck } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";

import { useAuth } from "@/features/auth/store/auth-context";
import { useMessages } from "@/features/messages/hooks/use-messages";
import { useConversationSocket } from "@/features/realtime/hooks/use-conversation-socket";
import { useTypingIndicator } from "@/features/realtime/hooks/use-typing-indicator";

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
  onBack,
}) {
  const { user } = useAuth();

  const [content, setContent] = useState("");

  const messagesContainerRef = useRef(null);
  const previousConversationIdRef = useRef(conversation.id);
  const previousMessageCountRef = useRef(0);
  const shouldJumpToLatestRef = useRef(true);
  const isNearBottomRef = useRef(true);
  const pendingOlderScrollRef = useRef(null);

  const {
    messages,
    isLoading,
    isSending,
    error,
    sendError,
    sendMessage,
    receiveMessage,
    updateMessagesRead,
    loadOlderMessages,
    isLoadingOlder,
    hasMore,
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

  function handleMessagesScroll() {
    const container = messagesContainerRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    isNearBottomRef.current = distanceFromBottom <= 100;

    if (
      container.scrollTop <= 100 &&
      !isLoading &&
      !isLoadingOlder &&
      hasMore &&
      !pendingOlderScrollRef.current
    ) {
      pendingOlderScrollRef.current = {
        scrollHeight: container.scrollHeight,
        scrollTop: container.scrollTop,
      };

      loadOlderMessages();
    }
  }

  useLayoutEffect(() => {
    const container = messagesContainerRef.current;

    if (!container || isLoading) return;

    const previousPosition = pendingOlderScrollRef.current;

    if (previousPosition) {
      if (messages.length > previousMessageCountRef.current) {
        const heightDifference =
          container.scrollHeight - previousPosition.scrollHeight;

        container.scrollTop = previousPosition.scrollTop + heightDifference;

        pendingOlderScrollRef.current = null;
      } else if (!isLoadingOlder) {
        pendingOlderScrollRef.current = null;
      }

      previousMessageCountRef.current = messages.length;
      return;
    }

    if (shouldJumpToLatestRef.current) {
      container.scrollTop = container.scrollHeight;

      shouldJumpToLatestRef.current = false;
      isNearBottomRef.current = true;
    } else if (
      messages.length > previousMessageCountRef.current &&
      isNearBottomRef.current
    ) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }

    previousMessageCountRef.current = messages.length;
  }, [conversation.id, messages, isLoading, isLoadingOlder]);

  useEffect(() => {
    if (previousConversationIdRef.current === conversation.id) return;

    previousConversationIdRef.current = conversation.id;
    previousMessageCountRef.current = 0;
    shouldJumpToLatestRef.current = true;
    isNearBottomRef.current = true;
    pendingOlderScrollRef.current = null;
  }, [conversation.id]);

  useEffect(() => {
    if (!socket || !isConnected || !isJoined || isLoading) return;

    socket.emit(
      "conversation:read",
      { conversationId: conversation.id },
      (response) => {
        if (!response?.success) {
          console.error(
            "Failed to mark conversation as read:",
            response?.message,
          );
        }
      },
    );
  }, [
    conversation.id,
    isConnected,
    isJoined,
    isLoading,
    messages.length,
    socket,
  ]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    function handleMessagesRead(data) {
      if (data.conversationId !== conversation.id) return;
      if (data.userId === user?.id) return;

      updateMessagesRead({
        messageIds: data.messageIds,
        readAt: data.readAt,
      });
    }

    socket.on("messages:read", handleMessagesRead);

    return () => {
      socket.off("messages:read", handleMessagesRead);
    };
  }, [conversation.id, isConnected, socket, updateMessagesRead, user?.id]);

  const otherParticipants = conversation.participants.filter(
    (participant) => participant.id !== user?.id,
  );

  const conversationName =
    otherParticipants.map((participant) => participant.username).join(", ") ||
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
    <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background">
      {/* Conversation header */}
      <header className="flex min-h-16 shrink-0 items-center gap-2 border-b border-border bg-surface px-3 py-2 sm:gap-3 sm:px-5">
        {/* Mobile back button */}
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden"
            onClick={onBack}
            aria-label="Back to conversations"
          >
            <ArrowLeft size={21} />
          </Button>
        )}

        <Avatar
          fallback={conversationName.slice(0, 2).toUpperCase()}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-foreground sm:text-base">
            {conversationName}
          </h2>

          {typingUsers.length > 0 ? (
            <p className="truncate text-xs text-primary">
              {conversation.type === "direct" ? (
                "Typing"
              ) : (
                <>
                  {typingUsers.map((user) => user.username).join(", ")}
                  {typingUsers.length === 1 ? " is" : " are"} typing
                </>
              )}
              <span className="ml-1 animate-pulse">...</span>
            </p>
          ) : (
            <p className="text-xs text-muted">
              {conversation.type === "direct" ? "Direct Message" : "Group Chat"}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              isConnected && isJoined ? "bg-success" : "bg-muted"
            }`}
          />
          <span className="hidden text-xs text-muted sm:inline">
            {isConnected && isJoined ? "Connected" : "Connecting..."}
          </span>
        </div>
      </header>

      {/* Message history */}
      <div
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 py-4 sm:px-5 sm:py-6"
      >
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loading text="Loading messages..." />
          </div>
        ) : error ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-center text-sm text-danger">{error}</p>
          </div>
        ) : (
          <>
            {isLoadingOlder && (
              <div className="flex justify-center py-3">
                <Loading text="Loading older messages..." />
              </div>
            )}

            {messages.length === 0 ? (
              <div className="flex flex-1 items-center justify-center">
                <div className="px-4 text-center">
                  <p className="text-sm font-medium text-foreground">
                    No messages yet
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Send a message to start this conversation.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-auto space-y-3 sm:space-y-4">
                {messages.map((message) => {
                  const isOwnMessage = message.sender_id === user?.id;
                  const isRead = Boolean(message.read_at);

                  return (
                    <div
                      key={message.id}
                      className={`flex ${
                        isOwnMessage ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] wrap-break-word rounded-2xl px-3 py-2 sm:max-w-[75%] sm:px-4 sm:py-2.5 ${
                          isOwnMessage
                            ? "rounded-br-md bg-primary text-white"
                            : "rounded-bl-md border border-border bg-surface text-foreground"
                        }`}
                      >
                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">
                          {message.content}
                        </p>

                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            isOwnMessage ? "text-white/75" : "text-muted"
                          }`}
                        >
                          <span>{formatMessageTime(message.created_at)}</span>

                          {isOwnMessage && (
                            <span title={isRead ? "Read" : "Sent"}>
                              {isRead ? (
                                <CheckCheck
                                  size={14}
                                  className="text-blue-300"
                                />
                              ) : (
                                <Check size={14} />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="mt-3 flex justify-start">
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
        <p className="shrink-0 px-3 pb-2 text-xs text-danger sm:px-5">
          {sendError}
        </p>
      )}

      {/* Message composer */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-border bg-surface px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-3 sm:p-4"
      >
        <div className="min-w-0 flex-1">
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
          size="md"
          className="shrink-0"
          disabled={!content.trim() || isSending || !isJoined}
          loading={isSending}
        >
          Send
        </Button>
      </form>
    </section>
  );
}
