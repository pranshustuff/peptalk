"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import { Room } from "@/types";
import CallActions from "../callActions";
import ParticipantGrid from "./participantGrid";
import WaitlistPanel from "./waitlistPanel";

export default function RoomClient({
  roomId,
  currentUserId,
  initialRoom,
}: {
  roomId: string;
  currentUserId: string;
  initialRoom: Room;
}) {
  const [room, setRoom] = useState<Room>(initialRoom);
  const [isHost, setIsHost] = useState(currentUserId === initialRoom.hostId);

  const router = useRouter();

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
      socket.once("connect", () => {
        console.log("RoomClient: connected, emitting JOIN_ROOM", { roomId, currentUserId });
        socket.emit(SocketEvents.JOIN_ROOM, { roomId, userId: currentUserId });
      });
    } else {
      console.log("RoomClient: already connected, emitting JOIN_ROOM", { roomId, currentUserId });
      socket.emit(SocketEvents.JOIN_ROOM, { roomId, userId: currentUserId });
    }

    const handleRoomUpdated = (updatedRoom: Room) => {
      console.log("ROOM_STATE_UPDATED received", updatedRoom);
      if (!updatedRoom.participants.some((participant) => participant.id === currentUserId)) {
        router.push("/");
        return;
      }

      setRoom(updatedRoom);
      setIsHost(updatedRoom.hostId === currentUserId);
    };

    const handleKicked = () => {
      router.push("/");
    };

    const handleDeclined = () => {
      router.push("/");
    };

    const handleParticipantsUpdated = (updatedParticipants: Room["participants"]) => {
      setRoom((prevRoom) => ({ ...prevRoom, participants: updatedParticipants }));
    };

    const handleWaitlistUpdated = (updatedWaitlist: Room["waitlist"]) => {
      setRoom((prevRoom) => ({ ...prevRoom, waitlist: updatedWaitlist }));
    };

    socket.on(SocketEvents.ROOM_STATE_UPDATED, handleRoomUpdated);
    socket.on(SocketEvents.KICKED, handleKicked);
    socket.on(SocketEvents.DECLINED, handleDeclined);
    socket.on(SocketEvents.PARTICIPANTS_UPDATED, handleParticipantsUpdated);
    socket.on(SocketEvents.WAITLIST_UPDATED, handleWaitlistUpdated);

    return () => {
      socket.off(SocketEvents.ROOM_STATE_UPDATED, handleRoomUpdated);
      socket.off(SocketEvents.KICKED, handleKicked);
      socket.off(SocketEvents.DECLINED, handleDeclined);
      socket.off(SocketEvents.PARTICIPANTS_UPDATED, handleParticipantsUpdated);
      socket.off(SocketEvents.WAITLIST_UPDATED, handleWaitlistUpdated);
      socket.disconnect();
    };
  }, [roomId, currentUserId]);

  return (
    <div className="flex h-screen flex-col bg-gray-900 text-white">
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <ParticipantGrid
            participants={room.participants}
            roomId={roomId}
            currentUserId={currentUserId}
            isHost={isHost}
          />
        </main>

        {isHost && <WaitlistPanel initialWaitlist={room.waitlist} roomId={roomId} />}
      </div>

      <footer className="flex items-center justify-center gap-4 bg-gray-950 p-4">
        <CallActions roomId={roomId} userId={currentUserId} />
      </footer>
    </div>
  );
}
