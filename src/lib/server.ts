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
    socket.on(SocketEvents.JOIN_ROOM, (roomId: string, userId:string) =>{
        socket.data.roomId = roomId
        socket.data.userId = userId
        socket.join(roomId)
    })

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
            await roomStore.joinWaitlist(roomId, userId, guestName);

            const room = roomStore.getRoom(roomId);

            if (!room) return;
            console.log("Waitlist Joined")
            io.to(roomId).emit(
                SocketEvents.WAITLIST_UPDATED,
                room.waitlist
            );
        }
    );
});

// The server was created but never started listening for connections.
httpServer.listen(PORT, () => {
  console.log(`Socket.IO server running on http://localhost:${PORT}`);
});
