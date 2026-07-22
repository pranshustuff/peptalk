"use client"


import { useEffect, useState } from "react";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import { Participant } from "@/types";

export default function UserUpdates({
  initialUserList,
}: {
  initialUserList: Participant[];
}) {
  const [userlist, setUserList] = useState(initialUserList);

  useEffect(() => {
    socket.on(SocketEvents.PARTICIPANTS_UPDATED, (updatedUserList: Participant[]) => {
      console.log("PARTICIPANT_UPDATED received", updatedUserList);
      setUserList(updatedUserList);
    });

    return () => {
      socket.off(SocketEvents.PARTICIPANTS_UPDATED);
    };
  }, []);

  return (
    <div></div>
  );
}