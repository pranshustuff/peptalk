"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "../components/ui/Button";
import NavBar from "../components/ui/NavBar";
import Link from "next/link";

export default function Home() {
  const [roomCode, setRoomCode] = useState("");
  const router = useRouter();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      router.push(`/join/${roomCode.trim()}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
    <NavBar />
    <main className="flex flex-1 flex-col items-center justify-center p-4">
      <div className="container mx-auto mb-24 flex flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
          PepTalk
        </h1>
        <p className="max-w-[600px] text-gray-500 md:text-xl dark:text-gray-400">
          Join and host in minutes.
        </p>
        <div className="flex w-full max-w-md flex-col items-center gap-4">
          <form
            onSubmit={handleJoin}
            className="flex w-full items-center space-x-2"
          >
            <input
              className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:text-gray-50 dark:focus:ring-blue-500"
              placeholder="Enter room code"
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
            />
            <Button type="submit">Join Meet</Button>
          </form>
        </div>
      </div>
    </main>
  </div>
  );
}
