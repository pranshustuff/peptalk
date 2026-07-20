"use server";

import { redirect } from "next/navigation";
import { roomStore } from "@/lib/rooms";
import { auth } from "@clerk/nextjs/server";

export async function leaveRoomAction(room_code: string) {
  const { userId } = await auth();

  if (!userId) return;

  if (await roomStore.leaveRoom(room_code, userId)){
    redirect(`/`);
  }
  console.log(roomStore.rooms)

}