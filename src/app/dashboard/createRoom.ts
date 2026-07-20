"use server";
import { redirect } from "next/navigation";
import { roomStore } from "@/lib/rooms";
import { auth } from "@clerk/nextjs/server";

export async function createRoomAction() {
  const { userId } = await auth();

  if (!userId) return;

  const roomCode = await roomStore.createRoom(userId);
  console.log(roomStore.rooms)

  redirect(`/room/${roomCode}`);
}