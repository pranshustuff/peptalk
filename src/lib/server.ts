import { createServer } from "http";
import { Server } from "socket.io";
import { SocketEvents } from "../socket-events";
import { roomStore } from "./rooms";

const PORT = 3001;
const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin:
      process.env.NODE_ENV === "production"
        ? false
        : ["http://localhost:3000", "http://localhost:5500"],
  },
});

io.on("connection", socket => {
    socket.on(
        SocketEvents.JOIN_ROOM,
        (payload: { roomId: string; userId: string } | string, maybeUserId?: string) => {
            let roomId: string;
            let userId: string;

            if (typeof payload === "object" && payload !== null && "roomId" in payload) {
                roomId = payload.roomId;
                userId = payload.userId;
            } else {
                roomId = payload as string;
                userId = maybeUserId ?? "";
            }

            socket.data.roomId = roomId;
            socket.data.userId = userId;
            socket.join(roomId);
            console.log("Socket joined room:", roomId, "userId:", userId);
        }
    );

    socket.on(
        SocketEvents.JOIN_WAITLIST,
        async ({
            roomId,
            userId,
            guestName,
        }: {
            roomId: string;
            userId: string;
            guestName?: string;
        }) => {
            const success = await roomStore.joinWaitlist(roomId, userId, guestName);
            console.log("JOIN_WAITLIST received", { roomId, userId, guestName, success });

            const room = await roomStore.getRoom(roomId);
            if (!room) {
                console.warn("JOIN_WAITLIST: room not found", roomId);
                return;
            }

            console.log("Emitting WAITLIST_UPDATED to room", roomId, "waitlist length", room.waitlist.length);
            io.to(roomId).emit(SocketEvents.WAITLIST_UPDATED, room.waitlist);
        }
    );

    socket.on(
        SocketEvents.TOGGLE_MUTE,
        async ({
            roomId,
            userId,
        }: {
            roomId: string;
            userId: string;
        }) => {
            const success = await roomStore.toggleMute(roomId, userId);
            console.log("Mute Toggle for User:", userId, "in Room:", roomId, "success:", success);

            const room = await roomStore.getRoom(roomId);
            if (!room) {
                console.warn("TOGGLE_MUTE: room not found", roomId);
                return;
            }

            io.to(roomId).emit(SocketEvents.PARTICIPANTS_UPDATED, room.participants);
            io.to(roomId).emit(SocketEvents.ROOM_STATE_UPDATED, room);
        }
    );

    socket.on(
        SocketEvents.ADD_PARTICIPANT,
        async ({
            roomId,
            userId,
        }: {
            roomId: string;
            userId: string;
        }) => {
            const success = await roomStore.addParticipant(roomId, userId);
            console.log("ADD_PARTICIPANT", { roomId, userId, success });

            const room = await roomStore.getRoom(roomId);
            if (!room) {
                console.warn("ADD_PARTICIPANT: room not found", roomId);
                return;
            }

            const sockets = await io.in(roomId).fetchSockets();

            const hostSocket = sockets.find(
                (connectedSocket) => connectedSocket.data.userId === room.hostId
            );

            hostSocket?.emit(SocketEvents.START_WEBRTC_OFFER, {
                participantId: userId,
            });

            io.to(roomId).emit(SocketEvents.PARTICIPANTS_UPDATED, room.participants);
            io.to(roomId).emit(SocketEvents.WAITLIST_UPDATED, room.waitlist);
            io.to(roomId).emit(SocketEvents.ROOM_STATE_UPDATED, room);
        }
    );

    socket.on(
        SocketEvents.LEAVE_WAITLIST,
        async ({
            roomId,
            userId,
        }: {
            roomId: string;
            userId: string;
        }) => {
            const success = await roomStore.leaveWaitlist(roomId, userId);
            console.log("LEAVE_WAITLIST", { roomId, userId, success });

            const stayedSockets = await io.in(roomId).fetchSockets();
            for (const connectedSocket of stayedSockets) {
                if (connectedSocket.data.userId === userId) {
                    connectedSocket.emit(SocketEvents.DECLINED, { roomId, userId });
                    connectedSocket.leave(roomId);
                }
            }

            const room = await roomStore.getRoom(roomId);
            if (!room) {
                console.warn("LEAVE_WAITLIST: room not found", roomId);
                return;
            }

            io.to(roomId).emit(SocketEvents.WAITLIST_UPDATED, room.waitlist);
            io.to(roomId).emit(SocketEvents.ROOM_STATE_UPDATED, room);
        }
    );

    socket.on(
        SocketEvents.LEAVE_ROOM,
        async (
            {
                roomId,
                userId,
            }: {
                roomId: string;
                userId: string;
            },
            callback?: (response: { success: boolean }) => void
        ) => {
            const success = await roomStore.leaveRoom(roomId, userId);
            console.log("LEAVE_ROOM", { roomId, userId, success });

            const kickedSockets = await io.in(roomId).fetchSockets();
            for (const connectedSocket of kickedSockets) {
                if (connectedSocket.data.userId === userId) {
                    connectedSocket.emit(SocketEvents.KICKED, { roomId, userId });
                    connectedSocket.leave(roomId);
                }
            }

            const room = await roomStore.getRoom(roomId);
            if (!room) {
                io.to(roomId).emit(SocketEvents.PARTICIPANTS_UPDATED, []);
                callback?.({ success });
                return;
            }

            io.to(roomId).emit(SocketEvents.PARTICIPANTS_UPDATED, room.participants);
            io.to(roomId).emit(SocketEvents.ROOM_STATE_UPDATED, room);
            io.to(roomId).emit(SocketEvents.WAITLIST_UPDATED, room.waitlist);
            callback?.({ success });
        }
    );

    socket.on(
        SocketEvents.WEBRTC_OFFER,
        ({
            roomId,
            offer,
        }: {
            roomId: string;
            offer: RTCSessionDescriptionInit;
        }) => {
            socket.to(roomId).emit(SocketEvents.WEBRTC_OFFER, {
                from: socket.data.userId,
                offer,
            });
        }
    );

    socket.on(
        SocketEvents.WEBRTC_ANSWER,
        ({
            roomId,
            answer,
        }: {
            roomId: string;
            answer: RTCSessionDescriptionInit;
        }) => {
            socket.to(roomId).emit(SocketEvents.WEBRTC_ANSWER, {
                from: socket.data.userId,
                answer,
            });
        }
    );

    socket.on(
        SocketEvents.WEBRTC_ICE_CANDIDATE,
        ({
            roomId,
            candidate,
        }: {
            roomId: string;
            candidate: RTCIceCandidateInit;
        }) => {
            socket.to(roomId).emit(SocketEvents.WEBRTC_ICE_CANDIDATE, {
                from: socket.data.userId,
                candidate,
            });
        }
    );
    
});

// The server was created but never started listening for connections.
httpServer.listen(PORT, () => {
  console.log(`Socket.IO server running on http://localhost:${PORT}`);
});

