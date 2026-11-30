"use client";

import { useEffect, useState } from "react";

export function useConversationSocket({
  socket,
  isConnected,
  conversationId,
  userId,
  onNewMessage,
}) {
  const [room, setRoom] = useState({
    socket: null,
    conversationId: null,
    isJoined: false,
  });

  useEffect(() => {
    if (!socket || !isConnected || !conversationId) return;

    let isActive = true;

    function handleNewMessage(message) {
      if (message.conversation_id !== conversationId) return;
      // Add incoming message to react state
      onNewMessage(message);

      // Don't mark our own msgs as delivered
      if (message.sender_id === userId) return;

      // Notify backend that this recipient received the message
      socket.emit(
        "message:delivered",
        {
          messageId: message.id,
        },
        (response) => {
          if (!response?.success) {
            console.error(
              "Failed to mark message as delivered:",
              response?.message,
            );
          }
        },
      );
    }

    socket.on("message:new", handleNewMessage);

    socket.emit("conversation:join", { conversationId }, (response) => {
      if (!isActive) return;

      if (response?.success) {
        setRoom({
          socket,
          conversationId,
          isJoined: true,
        });
      } else {
        console.error(
          "Failed to join conversation:",
          response?.message || "Unknown error",
        );
      }
    });

    return () => {
      isActive = false;
      socket.off("message:new", handleNewMessage);

      if (socket.connected) {
        socket.emit("conversation:leave", { conversationId });
      }
    };
  }, [socket, isConnected, conversationId, onNewMessage, userId]);

  const isJoined =
    room.socket === socket &&
    room.conversationId === conversationId &&
    room.isJoined;

  return { isJoined };
}
