"use server";

import { roomStore } from "@/lib/rooms";
import { redirect } from "next/navigation";
import getCurrentUserId from "@/utils/getUserId";

export async function joinWaitlistAction(formData: FormData) {
  const roomId = formData.get("roomId") as string;
  const guestName = formData.get("guestName") as string | null;
  const userId = await getCurrentUserId();

  if (!roomId || !userId) {
    // userId should always exist because of middleware
    throw new Error("Room ID or User ID is missing.");
  }

  const room = await roomStore.getRoom(roomId);
  if (!room) {
    redirect("/?error=room_not_found");
    return;
  }

  await roomStore.joinWaitlist(roomId, userId, guestName ?? undefined);

  // Redirect back to the join page, which will then show the waiting room UI
  redirect(`/join/${roomId}`);
}