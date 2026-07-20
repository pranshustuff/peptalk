import Image from "next/image";
import Link from "next/link";
import { Participant } from "@/types";
import { roomStore } from "@/lib/rooms";
import { leaveRoomAction } from "../leaveRoom";
import Button from '@/components/ui/Button'

interface RoomPageProps {
  params: Promise<{
    code: string;
  }>;
}

export default async function Room({ params }: RoomPageProps) {
  console.log(roomStore.rooms)
  const { code } = await params;
  const room = roomStore.getRoom(code);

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

  return (
    <div className="flex h-screen flex-col bg-gray-900 text-white">
      <main className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {room.participants?.map((participant: Participant) => (
            <div
              key={participant.id}
              className="relative flex items-center justify-center aspect-video overflow-hidden rounded-lg bg-gray-800"
            >
              <Image
                src={participant.imageUrl || "/default-avatar.png"}
                alt={participant.name || "Participant"}
                width={96}
                height={96}
                className="rounded-full object-cover"
              />
              <div className="absolute bottom-2 left-2 rounded-md bg-black bg-opacity-50 px-2 py-1">
                <p className="text-sm text-white">{participant.name}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="flex items-center justify-center gap-4 bg-gray-950 p-4">
        <button className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-600">
          Mute
        </button>
        <form action={leaveRoomAction.bind(null, room.id)}>
          <Button variant="danger">Leave Room</Button>
        </form>
      </footer>
    </div>
  );
}
