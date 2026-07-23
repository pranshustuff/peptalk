"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket-client";
import { SocketEvents } from "@/socket-events";
import { Room } from "@/types";
import CallActions from "../callActions";
import ParticipantGrid from "./participantGrid";
import WaitlistPanel from "./waitlistPanel";
import { WebRTCManager } from "@/lib/webrtc";

export default function RoomClient({
  roomId,
  currentUserId,
  initialRoom,
}: {
  roomId: string;
  currentUserId: string;
  initialRoom: Room;
}) {
  const [room, setRoom] = useState(initialRoom);
  const [isHost, setIsHost] = useState(currentUserId === initialRoom.hostId);
  const [rtc] = useState(() => new WebRTCManager());
  const [speakingUsers, setSpeakingUsers] = useState<Set<string>>(new Set());

  const router = useRouter();

  const roomRef = useRef(room);
  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    const setupRtc = async () => {
      await rtc.init();

      rtc.onIceCandidate((candidate) => {
        socket.emit(SocketEvents.WEBRTC_ICE_CANDIDATE, {
          roomId,
          candidate,
        });
      });

      rtc.onSpeaking((speaking) => {
        setSpeakingUsers(() => {
          const remoteParticipant = roomRef.current.participants.find(
            (p) => p.id !== currentUserId
          );

          if (!remoteParticipant) {
            return new Set();
          }

          return speaking
            ? new Set([remoteParticipant.id])
            : new Set();
        });
      });
    };

    setupRtc().catch(console.error);

    if (!socket.connected) {
      socket.connect();

      socket.once("connect", () => {
        socket.emit(SocketEvents.JOIN_ROOM, {
          roomId,
          userId: currentUserId,
        });
      });
    } else {
      socket.emit(SocketEvents.JOIN_ROOM, {
        roomId,
        userId: currentUserId,
      });
    }

    const handleRoomUpdated = (updatedRoom: Room) => {
      if (
        !updatedRoom.participants.some(
          (participant) => participant.id === currentUserId
        )
      ) {
        router.push("/");
        return;
      }

      setRoom(updatedRoom);
      setIsHost(updatedRoom.hostId === currentUserId);
    };

    const handleParticipantsUpdated = (
      updatedParticipants: Room["participants"]
    ) => {
      setRoom((prev) => ({
        ...prev,
        participants: updatedParticipants,
      }));

      const me = updatedParticipants.find(
        (p) => p.id === currentUserId
      );

      if (me) {
        rtc.toggleMute(me.isMuted);
      }
    };

    const handleWaitlistUpdated = (
      updatedWaitlist: Room["waitlist"]
    ) => {
      setRoom((prev) => ({
        ...prev,
        waitlist: updatedWaitlist,
      }));
    };

    const handleOffer = async ({
      offer,
    }: {
      from: string;
      offer: RTCSessionDescriptionInit;
    }) => {
      const answer = await rtc.handleOffer(offer);

      socket.emit(SocketEvents.WEBRTC_ANSWER, {
        roomId,
        answer,
      });
    };

    const handleAnswer = async ({
      answer,
    }: {
      from: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      await rtc.handleAnswer(answer);
    };

    const handleIceCandidate = async ({
      candidate,
    }: {
      from: string;
      candidate: RTCIceCandidateInit;
    }) => {
      await rtc.handleIceCandidate(candidate);
    };

    const handleStartOffer = async () => {
      const offer = await rtc.makeOffer();

      socket.emit(SocketEvents.WEBRTC_OFFER, {
        roomId,
        offer,
      });
    };

    socket.on(SocketEvents.ROOM_STATE_UPDATED, handleRoomUpdated);
    socket.on(SocketEvents.PARTICIPANTS_UPDATED, handleParticipantsUpdated);
    socket.on(SocketEvents.WAITLIST_UPDATED, handleWaitlistUpdated);

    socket.on(SocketEvents.KICKED, () => router.push("/"));
    socket.on(SocketEvents.DECLINED, () => router.push("/"));

    socket.on(SocketEvents.WEBRTC_OFFER, handleOffer);
    socket.on(SocketEvents.WEBRTC_ANSWER, handleAnswer);
    socket.on(SocketEvents.WEBRTC_ICE_CANDIDATE, handleIceCandidate);
    socket.on(SocketEvents.START_WEBRTC_OFFER, handleStartOffer);

    return () => {
      rtc.destroy();

      socket.off(SocketEvents.ROOM_STATE_UPDATED, handleRoomUpdated);
      socket.off(SocketEvents.PARTICIPANTS_UPDATED, handleParticipantsUpdated);
      socket.off(SocketEvents.WAITLIST_UPDATED, handleWaitlistUpdated);

      socket.off(SocketEvents.WEBRTC_OFFER, handleOffer);
      socket.off(SocketEvents.WEBRTC_ANSWER, handleAnswer);
      socket.off(SocketEvents.WEBRTC_ICE_CANDIDATE, handleIceCandidate);
      socket.off(SocketEvents.START_WEBRTC_OFFER, handleStartOffer);

      socket.disconnect();
    };
  }, [roomId, currentUserId, rtc, router]);

  return (
    <div className="flex h-screen flex-col bg-gray-900 text-white">
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <ParticipantGrid
            participants={room.participants}
            speakingUsers={speakingUsers}
            roomId={roomId}
            currentUserId={currentUserId}
            isHost={isHost}
          />
        </main>

        {isHost && (
          <WaitlistPanel
            initialWaitlist={room.waitlist}
            roomId={roomId}
          />
        )}
      </div>

      <footer className="flex items-center justify-center gap-4 bg-gray-950 p-4">
        <CallActions
          roomId={roomId}
          userId={currentUserId}
        />
      </footer>
    </div>
  );
}