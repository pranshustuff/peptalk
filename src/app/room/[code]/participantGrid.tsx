"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import { Participant } from "@/types";
import { leaveRoom, toggleMute } from "../callActions";

export default function ParticipantGrid({
  participants,
  roomId,
  currentUserId,
  isHost,
}: {
  participants: Participant[];
  roomId: string;
  currentUserId: string;
  isHost: boolean;
}) {
  const [userList, setUserList] = useState<Participant[]>(participants);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    const handleParticipantsUpdated = (updatedList: Participant[]) => {
      console.log("PARTICIPANTS_UPDATED received", updatedList);
      setUserList(updatedList);
    };

    socket.on(SocketEvents.PARTICIPANTS_UPDATED, handleParticipantsUpdated);

    return () => {
      socket.off(SocketEvents.PARTICIPANTS_UPDATED, handleParticipantsUpdated);
    };
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 p-4">
      {userList.map((participant) => (
        <div
          key={participant.id}
          className="relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-lg bg-gray-800 p-4 text-center"
        >
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gray-700">
            <img
              src={participant.imageUrl || "/default-avatar.png"}
              alt={participant.name || "Participant"}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{participant.name}</p>
            <p className="text-xs text-gray-400">
              {participant.isMuted ? "Muted" : "Unmuted"}
            </p>
          </div>

          {isHost && participant.id !== currentUserId && (
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() => toggleMute(roomId, participant.id)}
              >
                {participant.isMuted ? "Unmute" : "Mute"}
              </Button>
              <Button
                variant="danger"
                onClick={() => leaveRoom(roomId, participant.id)}
              >
                Kick
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
