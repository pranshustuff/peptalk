import { io, Socket } from "socket.io-client";

const URL =
  process.env.NODE_ENV === "production" ? undefined : "http://localhost:3001";

export const socket: Socket = io(URL, {
  autoConnect: false,
});

// Basic connection logging for debugging
socket.on("connect", () => {
  console.log("Socket.IO: Connected to server.");
});

socket.on("disconnect", (reason) => {
  console.log(`Socket.IO: Disconnected from server. Reason: ${reason}`);
});

socket.on("connect_error", (err) => {
  console.error(`Socket.IO: Connection error: ${err.message}`);
});