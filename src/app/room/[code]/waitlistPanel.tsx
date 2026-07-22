"use client";

import { useEffect, useState } from "react";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import Button from "@/components/ui/Button";
import { Participant } from "@/types";
import { addParticipant, leaveWaitlist } from "../callActions";

export default function WaitlistPanel({
  initialWaitlist,
  roomId,
}: {
  initialWaitlist: Participant[];
  roomId: string;
}) {
  const [waitlist, setWaitlist] = useState(initialWaitlist);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.on(SocketEvents.WAITLIST_UPDATED, (updatedWaitlist: Participant[]) => {
      console.log("WAITLIST_UPDATED received", updatedWaitlist);
      setWaitlist(updatedWaitlist);
    });

    return () => {
      socket.off(SocketEvents.WAITLIST_UPDATED);
    };
  }, []);

  return (
    <aside className="w-80 flex-shrink-0 border-l border-gray-700 bg-gray-800 p-4">
      <h2 className="mb-4 text-xl font-bold">
        Waitlist ({waitlist.length})
      </h2>

      <div className="space-y-4">
        {waitlist.length > 0 ? (
          waitlist.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg bg-gray-700 p-3"
            >
              <p>{p.name}</p>

              <div className="flex gap-2">
                <Button onClick={() => addParticipant(roomId, p.id)}>
                  Accept
                </Button>
                <Button
                  variant="danger"
                  onClick={() => leaveWaitlist(roomId, p.id)}
                >
                  Decline
                </Button>
              </div>
            </div>
          ))
        ) : (
          <p>No one is waiting.</p>
        )}
      </div>
    </aside>
  );
}