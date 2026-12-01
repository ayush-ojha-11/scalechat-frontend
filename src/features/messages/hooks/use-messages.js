"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getMessages } from "../services/message-service";

const EMPTY_RESULT = {
  conversationId: null,
  accessToken: null,
  messages: [],
  error: null,
  nextCursor: null,
  hasMore: false,
};

function normalizeMessage(message) {
  return {
    ...message,
    read_at: message.read_at ?? null,
  };
}

export function useMessages(conversationId, accessToken, socket, isConnected) {
  const [result, setResult] = useState(EMPTY_RESULT);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const loadingOlderRef = useRef(false);

  const isCurrentResult =
    result.conversationId === conversationId &&
    result.accessToken === accessToken;

  useEffect(() => {
    if (!conversationId || !accessToken) return;

    const controller = new AbortController();

    async function loadMessages() {
      try {
        const data = await getMessages({
          conversationId,
          accessToken,
          limit: 50,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setResult({
            conversationId,
            accessToken,
            messages: data.messages.map(normalizeMessage),
            error: null,
            nextCursor: data.pagination.nextCursor,
            hasMore: data.pagination.hasMore,
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setResult({
          conversationId,
          accessToken,
          messages: [],
          error: error.message,
          nextCursor: null,
          hasMore: false,
        });
      }
    }

    loadMessages();

    return () => controller.abort();
  }, [conversationId, accessToken]);

  const messages = isCurrentResult ? result.messages : [];
  const error = isCurrentResult ? result.error : null;
  const hasMore = isCurrentResult && result.hasMore;

  const isLoading = Boolean(conversationId && accessToken) && !isCurrentResult;

  const loadOlderMessages = useCallback(async () => {
    if (
      !conversationId ||
      !accessToken ||
      !isCurrentResult ||
      !result.hasMore ||
      !result.nextCursor ||
      loadingOlderRef.current
    ) {
      return;
    }

    loadingOlderRef.current = true;
    setIsLoadingOlder(true);

    try {
      const data = await getMessages({
        conversationId,
        accessToken,
        limit: 50,
        cursor: result.nextCursor,
      });

      setResult((current) => {
        if (
          current.conversationId !== conversationId ||
          current.accessToken !== accessToken
        ) {
          return current;
        }

        const existingIds = new Set(
          current.messages.map((message) => message.id),
        );

        const olderMessages = data.messages
          .filter((message) => !existingIds.has(message.id))
          .map(normalizeMessage);

        return {
          ...current,
          messages: [...olderMessages, ...current.messages],
          nextCursor: data.pagination.nextCursor,
          hasMore: data.pagination.hasMore,
        };
      });
    } catch (error) {
      console.error("Failed to load older messages:", error);
    } finally {
      loadingOlderRef.current = false;
      setIsLoadingOlder(false);
    }
  }, [conversationId, accessToken, isCurrentResult, result]);

  const sendMessage = useCallback(
    async (content) => {
      if (!conversationId || !accessToken || !content.trim()) {
        return false;
      }

      if (!socket || !isConnected) {
        setSendError("Connection lost. Please try again.");
        return false;
      }

      setIsSending(true);
      setSendError(null);

      try {
        const message = await new Promise((resolve, reject) => {
          socket.timeout(10000).emit(
            "message:send",
            {
              conversationId,
              content: content.trim(),
            },
            (timeoutError, response) => {
              if (timeoutError) {
                reject(new Error("Message sending timed out."));
                return;
              }

              if (!response?.success || !response.data) {
                reject(
                  new Error(response?.message || "Unable to send message."),
                );
                return;
              }

              resolve(response.data);
            },
          );
        });

        setResult((current) => {
          if (
            current.conversationId !== conversationId ||
            current.accessToken !== accessToken
          ) {
            return current;
          }

          if (current.messages.some((item) => item.id === message.id)) {
            return current;
          }

          return {
            ...current,
            messages: [...current.messages, normalizeMessage(message)],
          };
        });

        return true;
      } catch (error) {
        setSendError(error.message || "Unable to send message.");
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [conversationId, accessToken, socket, isConnected],
  );

  const receiveMessage = useCallback(
    (message) => {
      setResult((current) => {
        if (
          current.conversationId !== conversationId ||
          current.accessToken !== accessToken
        ) {
          return current;
        }

        if (current.messages.some((item) => item.id === message.id)) {
          return current;
        }

        return {
          ...current,
          messages: [...current.messages, normalizeMessage(message)],
        };
      });
    },
    [accessToken, conversationId],
  );

  const updateMessagesRead = useCallback(
    ({ messageIds, readAt }) => {
      const readMessageIds = new Set(messageIds);

      setResult((current) => {
        if (
          current.conversationId !== conversationId ||
          current.accessToken !== accessToken
        ) {
          return current;
        }

        return {
          ...current,
          messages: current.messages.map((message) =>
            readMessageIds.has(message.id)
              ? { ...message, read_at: readAt }
              : message,
          ),
        };
      });
    },
    [accessToken, conversationId],
  );

  return {
    messages,
    isLoading,
    isLoadingOlder,
    hasMore,
    error,
    sendError,
    sendMessage,
    receiveMessage,
    updateMessagesRead,
    loadOlderMessages,
  };
}
