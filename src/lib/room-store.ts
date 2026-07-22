import { Room, Participant } from "@/types";
import random_code from "@/utils/random-str";
import { clerkClient } from "@clerk/nextjs/server";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

const STORE_FILE = path.join(process.cwd(), ".room-store.json");

type RoomStoreData = Record<string, Room>;

async function loadRooms(): Promise<Map<string, Room>> {
  try {
    const file = await fs.readFile(STORE_FILE, "utf8");
    const data = JSON.parse(file) as RoomStoreData;
    return new Map(Object.entries(data));
  } catch (error: any) {
    if (error?.code === "ENOENT") {
      return new Map();
    }
    throw error;
  }
}

async function saveRooms(rooms: Map<string, Room>) {
  const data: RoomStoreData = Object.fromEntries(rooms.entries());
  await fs.writeFile(STORE_FILE, JSON.stringify(data, null, 2), "utf8");
}

export class RoomStore {
  rooms: Map<string, Room>;

  constructor(rooms?: Map<string, Room>) {
    this.rooms = rooms ?? new Map<string, Room>();
  }

  async reload() {
    this.rooms = await loadRooms();
  }

  async persist() {
    await saveRooms(this.rooms);
  }

  async createParticipant(userId?: string, guestName?: string) {
    let userID: string;
    let userName: string;
    let userImage: string | undefined;
    let isAuthenticated: boolean;

    if (userId) {
      userID = userId;
      try {
        const client = await clerkClient();
        const user = await client.users.getUser(userId);
        userName = user.fullName || user.firstName || user.username || `User ${userId.slice(0, 5)}`;
        userImage = user.imageUrl;
        isAuthenticated = true;
      } catch (e) {
        userName = guestName || `Guest ${userId.slice(0, 5)}`;
        isAuthenticated = false;
        userImage = undefined;
      }
    } else {
      userID = randomUUID();
      userName = guestName || "Anonymous";
      isAuthenticated = false;
    }

    const participant: Participant = {
      id: userID,
      name: userName,
      imageUrl: userImage,
      isAuthenticated,
      isMuted: true,
    };

    return participant;
  }

  async createRoom(userId: string) {
    await this.reload();

    let roomCode = random_code();
    while (this.rooms.has(roomCode)) {
      roomCode = random_code();
    }

    const host = await this.createParticipant(userId);

    this.rooms.set(roomCode, {
      id: roomCode,
      hostId: userId,
      participants: [host],
      waitlist: [],
    });

    await this.persist();
    return roomCode;
  }

  async joinRoom(roomId: string, userId: string, guestName?: string) {
    await this.reload();

    const room = this.rooms.get(roomId);
    const user: Participant = await this.createParticipant(userId, guestName);
    if (room) {
      if (room.participants.some((p) => p.id === user.id)) {
        return false;
      } else if (room.participants.length === 6) {
        return false;
      }
      room.participants.push(user);
      await this.persist();
      return true;
    }
    return false;
  }

  async joinWaitlist(roomId: string, userId?: string, guestName?: string) {
    await this.reload();

    const room = this.rooms.get(roomId);
    if (!room) return false;
    if (!userId) return false;

    if (room.participants.some((p) => p.id === userId) || room.waitlist.some((p) => p.id === userId)) {
      return true;
    }

    const user: Participant = await this.createParticipant(userId, guestName);
    room.waitlist.push(user);
    await this.persist();
    return true;
  }

  async leaveRoom(roomId: string, userId: string) {
    await this.reload();

    const room = this.rooms.get(roomId);
    if (!room) return false;

    room.participants = room.participants.filter((p) => p.id !== userId);
    if (room.participants.length === 0) {
      this.rooms.delete(roomId);
    } else if (room.hostId === userId) {
      room.hostId = room.participants[0].id;
    }

    await this.persist();
    return true;
  }

  async leaveWaitlist(roomId: string, userId: string) {
    await this.reload();

    const room = this.rooms.get(roomId);
    if (!room || !userId) return false;

    room.waitlist = room.waitlist.filter((p) => p.id !== userId);
    await this.persist();
    return true;
  }

  async addParticipant(roomId: string, userId: string) {
    await this.reload();

    const room = this.rooms.get(roomId);
    if (!room || !userId) return false;

    const alreadyJoined = room.participants.some((p) => p.id === userId);
    if (alreadyJoined) return false;

    const waitlistIndex = room.waitlist.findIndex((p) => p.id === userId);
    if (waitlistIndex === -1) return false;

    const participant = room.waitlist.splice(waitlistIndex, 1)[0];
    room.participants.push(participant);

    await this.persist();
    return true;
  }

  async toggleMute(roomId: string, userId: string) {
    await this.reload();
    const room = this.rooms.get(roomId);
    if (!room) return false;

    const participant = room.participants.find((p) => p.id === userId);
    if (!participant) return false;

    participant.isMuted = !participant.isMuted;

    await this.persist();
    return true;
  }

  async getRoom(roomId: string) {
    await this.reload();
    return this.rooms.get(roomId);
  }
}