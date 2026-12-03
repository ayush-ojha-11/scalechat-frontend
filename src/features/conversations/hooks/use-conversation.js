"use client";

import { useEffect, useState } from "react";
import { getConversationById } from "@/features/conversations/services/conversation-service";

export function useConversation(conversationId, accessToken) {
  const [result, setResult] = useState({
    conversationId: null,
    accessToken: null,
    conversation: null,
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function fetchConversation() {
      setResult({
        conversationId,
        accessToken,
        conversation: null,
        isLoading: true,
        error: null,
      });

      try {
        const conversation = await getConversationById({
          conversationId,
          accessToken,
          signal: controller.signal,
        });

        if (!isActive) return;

        setResult({
          conversationId,
          accessToken,
          conversation,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        if (!isActive || error.name === "AbortError") return;

        setResult({
          conversationId,
          accessToken,
          conversation: null,
          isLoading: false,
          error: error.message || "Unable to load this conversation.",
        });
      }
    }

    fetchConversation();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [conversationId, accessToken]);

  // Prevent displaying the previous conversation while a new one loads.
  const isCurrentResult =
    result.conversationId === conversationId &&
    result.accessToken === accessToken;

  return {
    conversation: isCurrentResult ? result.conversation : null,
    isLoading: isCurrentResult
      ? result.isLoading
      : Boolean(conversationId && accessToken),
    error: isCurrentResult ? result.error : null,
  };
}
