import { io } from "socket.io-client";
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

export function createSocket(accessToken) {
  if (!SOCKET_URL) {
    throw new Error("NEXT_PUBLIC_SOCKET_URL is not configured.");
  }

  if (!accessToken) {
    throw new Error("Access token is required to connect.");
  }

  return io(SOCKET_URL, {
    autoConnect: false,
    auth: {
      token: accessToken,
    },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
}
