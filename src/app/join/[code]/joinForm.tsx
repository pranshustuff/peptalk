"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import WaitingRoom from "./waiting-room";

interface JoinFormProps {
  roomId: string;
  userId: string;
  displayName?: string;
}

export default function JoinForm({
  roomId,
  userId,
  displayName,
}: JoinFormProps) {
  const [guestName, setGuestName] = useState("");
  const [waiting, setWaiting] = useState(false);

  if (waiting) {
    return <WaitingRoom />;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const payload = {
      roomId,
      userId,
      guestName: displayName ?? guestName,
    };

    if (!socket.connected) {
      socket.connect();
      socket.once("connect", () => {
        socket.emit(SocketEvents.JOIN_WAITLIST, payload);
      });
    } else {
      socket.emit(SocketEvents.JOIN_WAITLIST, payload);
    }

    // Optimistically show waiting room
    setWaiting(true);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      {!displayName && (
        <input
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          className="flex h-10 w-full rounded-md border border-gray-700 bg-transparent px-3 py-2 text-sm text-gray-50 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter your name to join"
          required
        />
      )}

      <Button type="submit">Request to Join</Button>
    </form>
  );
}