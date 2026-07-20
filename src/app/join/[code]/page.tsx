import { roomStore } from "@/lib/rooms";
import Link from "next/link";
import getCurrentUserId from "@/utils/getUserId";
import Button from "@/components/ui/Button";
import { joinWaitlistAction } from "./actions";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import WaitingRoom from "./waiting-room";

interface JoinPageProps {
  params: Promise<{
    code: string;
  }>;
}

export default async function JoinCodePage({ params }: JoinPageProps) {
  const { code } = await params;
  const room = roomStore.getRoom(code);
  const userId = await getCurrentUserId();
  const id = await getCurrentUserId();
  const user = await currentUser()

  if (room && id) {
    // If user is already in the room, redirect them.
    if (room.participants.some((p) => p.id === id)) {
      redirect(`/room/${code}`);
    }
    // If user is on the waitlist, show the waiting room.
    if (room.waitlist.some((p) => p.id === id)) {
      return <WaitingRoom />;
    }
  }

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
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 p-4 text-white">
      <div className="container mx-auto flex w-full max-w-md flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-4xl font-bold">Join Room</h1>
        <p className="rounded-md bg-gray-800 p-4 font-mono text-2xl">
          {code}
        </p>

        <form action={joinWaitlistAction} className="flex w-full flex-col gap-4">
          <input type="hidden" name="roomId" value={code} />
          {!user && (
            <input
              id="guestName"
              name="guestName"
              className="flex h-10 w-full rounded-md border border-gray-700 bg-transparent px-3 py-2 text-sm text-gray-50 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              placeholder="Enter your name to join"
              required
            />
          )}
          <Button type="submit">Request to Join</Button>
        </form>
      </div>
    </main>
  );
}
