"use client";

import { useEffect } from "react";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";

export default function JoinRoomSocket({
  roomId,
  userId,
}: {
  roomId: string;
  userId: string;
}) {
  useEffect(() => {
    socket.connect();

    socket.emit(SocketEvents.JOIN_ROOM, { roomId, userId });

    return () => {
      socket.disconnect();
    };
  }, [roomId, userId]);

  return null;
}