"use client";

import { createSocket } from "@/lib/socket/socket-client";
import { useEffect, useState } from "react";

export function useSocket(accessToken) {
  const [connection, setConnection] = useState({
    accessToken: null,
    socket: null,
    status: "disconnected",
    error: null,
  });

  useEffect(() => {
    if (!accessToken) return;

    let socket;
    try {
      socket = createSocket(accessToken);
    } catch (error) {
      return;
    }

    function handleConnect() {
      setConnection({
        accessToken,
        socket,
        status: "connected",
        error: null,
      });
    }

    function handleDisconnect() {
      setConnection((current) => ({
        ...current,
        status: "disconnected",
      }));
    }

    function handleConnectError(error) {
      setConnection((current) => ({
        ...current,
        socket,
        status: "error",
        error: error.message,
      }));
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [accessToken]);

  const isCurrentConnection = connection.accessToken === accessToken;

  return {
    socket: isCurrentConnection ? connection.socket : null,
    status: isCurrentConnection ? connection.status : "disconnected",
    error: isCurrentConnection ? connection.error : null,
    isConnected: isCurrentConnection && connection.status === "connected",
  };
}
