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
});

// The server was created but never started listening for connections.
httpServer.listen(PORT, () => {
  console.log(`Socket.IO server running on http://localhost:${PORT}`);
});
