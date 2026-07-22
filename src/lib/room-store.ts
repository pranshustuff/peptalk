import { Room, Participant } from "@/types";
import random_code from "@/utils/random-str";
import { clerkClient } from "@clerk/nextjs/server";
import { randomUUID } from "crypto";

export class RoomStore {
  rooms: Map<string, Room>;
  constructor() {
    this.rooms = new Map<string, Room>()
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
        // If getUser fails, assume it's a guest ID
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
      isAuthenticated: isAuthenticated,
      isMuted: true,
    };

    return participant;
  }


  async createRoom(userId:string) {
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

    return roomCode;
  }

  async joinRoom(roomId:string, userId:string, guestName?:string){
    const room = this.rooms.get(roomId);
    const user : Participant = await this.createParticipant(userId, guestName)
    if (room) {
      if (room.participants.some(p => p.id === user.id)) {
        return false;
      } else if (room.participants.length == 6) {
        return false
      }
      room.participants.push(user)
      return true
    } else {
      return false
    }
  }

  async joinWaitlist(roomId: string, userId?:string, guestName?: string){
    const room = this.rooms.get(roomId);
    if (!room) return false;

    if (!userId) return false;

    // If user is already in the room or on the waitlist, do nothing.
    if (room.participants.some(p => p.id === userId) || room.waitlist.some(p => p.id === userId)) {
      return true;
    }

    const user: Participant = await this.createParticipant(userId, guestName);
    room.waitlist.push(user);
    return true;
  }

  async leaveRoom(roomId:string, userId:string) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.participants = room.participants.filter(p => p.id !== userId);
      if (room.participants.length === 0){
        this.rooms.delete(roomId);
      } else {
        if (room.hostId === userId) {
          room.hostId = room.participants[0].id;
        }
      }
      return true
    } else {
      return false
    }
  }

  getRoom(roomId: string) {
    return this.rooms.get(roomId);
  }
  
}