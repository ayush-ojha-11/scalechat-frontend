"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getMessages,
  sendMessage as sendMessageRequest,
} from "../services/message-service";

const EMPTY_RESULT = {
  conversationId: null,
  accessToken: null,
  messages: [],
  error: null,
};
export function useMessages(conversationId, accessToken, socket, isConnected) {
  const [result, setResult] = useState(EMPTY_RESULT);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState(null);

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
            messages: data.messages,
            error: null,
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        setResult({
          conversationId,
          accessToken,
          messages: [],
          error: error.message,
        });
      }
    }

    loadMessages();
    return () => controller.abort();
  }, [conversationId, accessToken]);

  const messages = isCurrentResult ? result.messages : [];
  const error = isCurrentResult ? result.error : null;
  const isLoading = Boolean(conversationId && accessToken) && !isCurrentResult;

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

          const alreadyExists = current.messages.some(
            (item) => item.id === message.id,
          );

          if (alreadyExists) return current;

          return {
            ...current,
            messages: [...current.messages, message],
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
        const alreadyExists = current.messages.some(
          (item) => item.id === message.id,
        );

        if (alreadyExists) return current;

        return {
          ...current,
          messages: [...current.messages, message],
        };
      });
    },
    [accessToken, conversationId],
  );

  return {
    messages,
    isLoading,
    isSending,
    error,
    sendError,
    sendMessage,
    receiveMessage,
  };
}
