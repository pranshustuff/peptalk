import Link from "next/link";
import { roomStore } from "@/lib/rooms";
import getCurrentUserId from "@/utils/getUserId";
import RoomClient from "./roomClient";

interface RoomPageProps {
  params: Promise<{
    code: string;
  }>;
}

export default async function Room({ params }: RoomPageProps) {
  const userId = (await getCurrentUserId()) ?? "";
  console.log(roomStore.rooms);
  const { code } = await params;
  const room = await roomStore.getRoom(code);

  if (!room) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-900 text-white">
        <h1 className="text-2xl">
          Meeting does not exist or has already ended
        </h1>
        <Link
          href="/"
          className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          Return to Landing Page
        </Link>
      </main>
    );
  }

  const isHost = userId === room.hostId;

  return <RoomClient roomId={code} currentUserId={userId} initialRoom={room} />;
}
