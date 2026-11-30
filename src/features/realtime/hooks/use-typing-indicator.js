"use client";
import { useCallback, useEffect, useRef, useState } from "react";
const TYPING_TIMEOUT = 1500;
export function useTypingIndicator({ socket, isConnected, conversationId }) {
  const [typingState, setTypingState] = useState({
    conversationId: null,
    users: [],
  });

  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current && socket?.connected && conversationId) {
      socket.emit("typing:stop", { conversationId });
    }

    isTypingRef.current = false;
  }, [conversationId, socket]);

  const startTyping = useCallback(() => {
    if (!socket || !isConnected || !conversationId) return;

    if (!isTypingRef.current) {
      socket.emit("typing:start", { conversationId });
      isTypingRef.current = true;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, TYPING_TIMEOUT);
  }, [conversationId, isConnected, socket, stopTyping]);

  useEffect(() => {
    if (!socket || !isConnected || !conversationId) return;

    function handleTypingUpdate(data) {
      if (data.conversationId !== conversationId) return;

      setTypingState((current) => {
        const users =
          current.conversationId === conversationId ? current.users : [];

        const nextUsers = data.isTyping
          ? [
              ...users.filter((user) => user.userId !== data.userId),
              {
                userId: data.userId,
                username: data.username,
              },
            ]
          : users.filter((user) => user.userId !== data.userId);

        return {
          conversationId,
          users: nextUsers,
        };
      });
    }
    socket.on("typing:update", handleTypingUpdate);

    return () => {
      socket.off("typing:update", handleTypingUpdate);
    };
  }, [conversationId, isConnected, socket]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (isTypingRef.current && socket?.connected && conversationId) {
        socket.emit("typing:stop", { conversationId });
      }

      isTypingRef.current = false;
    };
  }, [conversationId, socket]);

  const typingUsers =
    typingState.conversationId === conversationId ? typingState.users : [];

  return {
    typingUsers,
    startTyping,
    stopTyping,
  };
}
