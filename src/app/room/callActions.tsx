"use client";

import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import Button from "@/components/ui/Button";

function emitSocketEvent(
  event: string,
  payload: Record<string, unknown>,
  callback?: (response: any) => void
) {
  console.log("emitSocketEvent", event, payload, { connected: socket.connected });

  const emit = () => {
    socket.emit(event, payload, callback);
  };

  if (!socket.connected) {
    socket.connect();
    socket.once("connect", () => {
      console.log("socket connected, emitting event", event);
      emit();
    });
  } else {
    emit();
  }
}

export function toggleMute(roomId: string, userId: string) {
  emitSocketEvent(SocketEvents.TOGGLE_MUTE, { roomId, userId });
}

export function leaveRoom(
  roomId: string,
  userId: string,
  callback?: (response: any) => void
) {
  emitSocketEvent(SocketEvents.LEAVE_ROOM, { roomId, userId }, callback);
}

export function addParticipant(roomId: string, userId: string) {
  emitSocketEvent(SocketEvents.ADD_PARTICIPANT, { roomId, userId });
}

export function leaveWaitlist(roomId: string, userId: string) {
  emitSocketEvent(SocketEvents.LEAVE_WAITLIST, { roomId, userId });
}

export default function CallActions({
  roomId,
  userId,
}: {
  roomId: string;
  userId: string;
}) {
  const router = useRouter();

  function handleLeaveRoom() {
    leaveRoom(roomId, userId, () => {
      socket.disconnect();
      router.push("/");
    });
  }

  function handleToggleMute() {
    toggleMute(roomId, userId);
  }

  return (
    <div className="flex items-center gap-4">
      <Button variant="secondary" onClick={handleToggleMute}>
        Toggle Mute
      </Button>
      <Button variant="danger" onClick={handleLeaveRoom}>
        Leave Room
      </Button>
    </div>
  );
}
