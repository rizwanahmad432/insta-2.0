import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const getSocket = (token?: string): Socket | null => {
  if (typeof window === "undefined") return null;

  if (!socket) {
    socket = io("http://localhost:3000/messages", {
      auth: { token },
      transports: ["websocket"],
      autoConnect: true,
    });
  } else if (token && socket.auth && typeof socket.auth === "object") {
    (socket.auth as Record<string, unknown>).token = token;
    if (!socket.connected) {
      socket.connect();
    }
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
